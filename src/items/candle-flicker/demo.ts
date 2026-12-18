/* ろうそくの揺れる明かり。台座の上のろうそく 1 本と、後ろに並ぶ柱と壁。
   強さ・傾き・伸びは candleFlicker の式だけで決まり、壁の明るさまで一緒に揺れる。
   比較の off は「一定の光」。カメラは固定。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { candleFlicker } from "./three";
import { createSprites } from "../../kit/sprites";
import type { Demo } from "../../demos/types";

const BASE_LIGHT = 16; // PointLight の基本の強さ(intensity の倍率を掛ける)

const demo: Demo = {
  id: "candle-flicker",
  still: 1.3, // 強さが約 89% まで落ちた、少し暗い瞬間
  setup(S) {
    S.studio({
      keyAzimuth: -40,
      keyElevation: 50,
      keyIntensity: 0.7,
      rim: 0.4,
      env: 0.12,
      fogNear: 9,
      fogFar: 26,
      shadowExtent: 6,
      focus: new THREE.Vector3(0, 1.2, -0.6),
    });

    // 後ろの壁と柱列(明るさの変化を受ける面)
    const wall = S.props.block(7.5, 3.8, 0.25, S.mat.matte("#5d554d"));
    wall.position.set(0, 0, -3.2);
    S.scene.add(wall);
    for (const x of [-2.4, -1.2, 0, 1.2, 2.4]) {
      const c = S.props.column(3.2, 0.24);
      c.position.set(x, 0, -2.55);
      S.scene.add(c);
    }

    // 台座とろうそく
    const pedestal = S.props.pedestal(0.85, 0.5, "amber");
    S.scene.add(pedestal);
    const top = pedestal.userData.top as number; // 台座の天面の高さ
    const candleH = 0.85;
    // 縁が溶けてくぼみ、蝋の垂れた胴
    const profile = [[0.001, 0], [0.175, 0], [0.163, 0.1], [0.16, candleH * 0.9], [0.166, candleH - 0.01], [0.15, candleH + 0.012],
      [0.12, candleH - 0.012], [0.07, candleH - 0.035], [0.001, candleH - 0.03]].map(([x, y]) => new THREE.Vector2(x, y));
    const wax = new THREE.MeshStandardMaterial({ color: "#efe4cf", roughness: 0.45, emissive: "#6a3a14", emissiveIntensity: 0.12 });
    const candle = new THREE.Mesh(new THREE.LatheGeometry(profile, 64), wax);
    candle.position.y = top;
    candle.castShadow = candle.receiveShadow = true;
    for (const [a, len] of [[0.5, 0.34], [1.9, 0.18], [3.5, 0.5], [5.2, 0.24]] as const) {
      const drip = new THREE.Mesh(new THREE.CapsuleGeometry(0.018, len, 4, 10), wax);
      drip.position.set(Math.cos(a) * 0.162, top + candleH - len / 2 - 0.01, Math.sin(a) * 0.162);
      drip.castShadow = true;
      S.scene.add(drip);
    }
    const wick = new THREE.Mesh(
      new THREE.CylinderGeometry(0.012, 0.012, 0.07, 10),
      S.mat.rubber(),
    );
    wick.position.y = top + candleH + 0.02;
    S.scene.add(candle, wick);

    // 炎: 球を縦に伸ばした形。原点は芯の位置で、傾きと伸びはこのグループに掛ける
    const flameY = top + candleH + 0.05;
    const flame = new THREE.Group();
    flame.position.set(0, flameY, 0);
    const teardrop = (r: number, h: number) =>
      new THREE.LatheGeometry(
        Array.from({ length: 25 }, (_, i) => {
          const v = i / 24;
          return new THREE.Vector2(Math.max(r * Math.sin(Math.PI * Math.min(v * 1.15, 1)) ** 0.8 * (1 - v ** 2.4), 0.001), v * h);
        }),
        32,
      );
    const flameMat = S.mat.glow("amber", 1.5);
    const outer = new THREE.Mesh(teardrop(0.075, 0.36), flameMat);
    const coreMat = S.mat.glow("bone", 1.9);
    const core = new THREE.Mesh(teardrop(0.038, 0.17), coreMat);
    core.position.y = 0.02;
    core.scale.set(1.02, 1, 1.02);
    core.renderOrder = 2;
    flameMat.transparent = true;
    flameMat.opacity = 0.72;
    flameMat.depthWrite = false;
    // 炎のまわりの淡い光
    const halo = createSprites(1, "glow", { additive: true });
    S.track(halo);
    const haloColor = new THREE.Color("#ff9a3c");
    flame.add(outer, core, halo);
    S.scene.add(flame);

    // 明かりそのもの。強さと位置が揺れに連動する
    const light = new THREE.PointLight("#ffb056", BASE_LIGHT, 0, 2);
    light.position.set(0, flameY + 0.16, 0);
    light.castShadow = true;
    light.shadow.mapSize.set(1024, 1024);
    light.shadow.bias = -0.004;
    S.scene.add(light);

    S.camera.fov = 38;
    S.camera.position.set(1.7, 1.85, 3.1);
    S.camera.updateProjectionMatrix();
    S.target.set(0, 1.35, -0.3);

    return {
      update(t, on) {
        const f = candleFlicker(t, on);
        flame.rotation.z = -f.lean; // 正の lean で +X 側へ傾く
        flame.scale.y = f.stretch;
        flameMat.emissiveIntensity = 1.5 * f.intensity;
        coreMat.emissiveIntensity = 1.9 * f.intensity;
        halo.put(0, [0, 0.16, 0], 0.5, haloColor, 0.22 * f.intensity);
        halo.done();
        light.intensity = BASE_LIGHT * f.intensity;
        light.position.set(
          Math.sin(f.lean) * 0.3,
          flameY + 0.3 * f.stretch,
          0,
        );
      },
      hud(t, on) {
        const f = candleFlicker(t, on);
        return {
          tag: on ? "不規則に揺れる" : "一定の光",
          lines: [
            `強さ ${fmt.pct(f.intensity)} · 傾き ${fmt.deg(THREE.MathUtils.radToDeg(f.lean), 1)}`,
            `炎の伸び ${fmt.pct(f.stretch)}`,
          ],
        };
      },
      select: [candle],
      backstage: {
        position: new THREE.Vector3(-6, 4.5, 6),
        target: new THREE.Vector3(0, 1.2, -0.8),
      },
    };
  },
};
export default demo;
