/* ろうそくの揺れる明かり。台座の上のろうそく 1 本と、後ろに並ぶ柱と壁。
   強さ・傾き・伸びは candleFlicker の式だけで決まり、壁の明るさまで一緒に揺れる。
   比較の off は「一定の光」。カメラは固定。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { candleFlicker } from "./three";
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
    const wall = S.props.block(7.5, 3.8, 0.25, S.mat.matte("bone"));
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
    const candle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.16, 0.17, candleH, 40),
      S.mat.ceramic("bone"),
    );
    candle.position.y = top + candleH / 2;
    candle.castShadow = candle.receiveShadow = true;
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
    const flameMat = S.mat.glow("amber", 2.6);
    const outer = new THREE.Mesh(new THREE.SphereGeometry(0.09, 32, 24), flameMat);
    outer.scale.set(0.75, 1.9, 0.75);
    outer.position.y = 0.14;
    const coreMat = S.mat.glow("bone", 3.2);
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.045, 24, 18), coreMat);
    core.scale.set(0.8, 1.8, 0.8);
    core.position.y = 0.08;
    // 炎のまわりの淡い光の膜
    const haloMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color("#ffb056"),
      transparent: true,
      opacity: 0.16,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const halo = new THREE.Mesh(new THREE.SphereGeometry(0.34, 32, 24), haloMat);
    halo.position.y = 0.14;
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
    S.camera.position.set(2.6, 2.0, 4.6);
    S.camera.updateProjectionMatrix();
    S.target.set(0, 1.35, -0.3);

    return {
      update(t, on) {
        const f = candleFlicker(t, on);
        flame.rotation.z = -f.lean; // 正の lean で +X 側へ傾く
        flame.scale.y = f.stretch;
        flameMat.emissiveIntensity = 2.6 * f.intensity;
        coreMat.emissiveIntensity = 3.2 * f.intensity;
        haloMat.opacity = 0.16 * f.intensity;
        light.intensity = BASE_LIGHT * f.intensity;
        light.position.set(
          Math.sin(f.lean) * 0.3,
          flameY + 0.16 * f.stretch,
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
