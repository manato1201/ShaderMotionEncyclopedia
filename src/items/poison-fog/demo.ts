/* 毒霧。毒の沼から緑の霧が立ちのぼり、枯れ木と岩の間を漂う。
   比較の off は「霧のない沼」(くすんだ灰緑)。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU, hash1, mod } from "../../kit/math";
import { LOOP, createPoisonMaterial } from "./three";
import { deadTree, mushroom } from "../../kit/dressing";
import { rockGeometry } from "../../kit/nature";
import { createSprites } from "../../kit/sprites";
import type { Demo } from "../../demos/types";

const SPORES = 140;
const demo: Demo = {
  id: "poison-fog",
  still: 1.4,
  setup(S) {
    const studio = S.studio({ floor: "plain", keyAzimuth: -35, keyElevation: 44, keyIntensity: 1.0, rim: 0.7, env: 0.1, fogNear: 7, fogFar: 20, focus: new THREE.Vector3(0, 0.8, 0) });
    // 毒の沼(円盤)
    const poolMat = studio.bind(createPoisonMaterial(0));
    const poolGeo = new THREE.CircleGeometry(2.1, 64);
    poolGeo.rotateX(-Math.PI / 2);
    const pool = new THREE.Mesh(poolGeo, poolMat);
    pool.position.set(0, 0.03, 0);
    S.scene.add(pool);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(2.12, 0.09, 10, 64), S.mat.matte("#33392c"));
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.04;
    rim.receiveShadow = true;
    S.scene.add(rim);
    // 霧の層(水平の板 4 枚+奥の縦の板 1 枚)
    const fogMats: THREE.ShaderMaterial[] = [];
    for (const [y, s] of [[0.35, 4.6], [0.8, 5.4], [1.3, 6.2], [1.9, 7.0]] as const) {
      const fm = studio.bind(createPoisonMaterial(1));
      fogMats.push(fm);
      const layerGeo = new THREE.PlaneGeometry(s, s * 0.72);
      layerGeo.rotateX(-Math.PI / 2);
      const layer = new THREE.Mesh(layerGeo, fm);
      layer.position.set(0, y, -0.2);
      layer.renderOrder = 6;
      S.scene.add(layer);
    }
    const backMat = studio.bind(createPoisonMaterial(1));
    fogMats.push(backMat);
    const back = new THREE.Mesh(new THREE.PlaneGeometry(9, 3.6), backMat);
    back.position.set(0, 1.7, -3.0);
    back.renderOrder = 4;
    S.scene.add(back);
    // 枯れ木と岩とキノコ
    for (const [x, z, s] of [[-2.9, -1.4, 1.2], [3.0, -1.8, 1.4]] as const) {
      const tree = deadTree(2.4, x > 0 ? 8 : 12, "#2a2a22");
      tree.position.set(x, 0, z);
      tree.scale.setScalar(s);
      S.scene.add(tree);
    }
    const capMat = S.mat.glow("#69e84a", 0.55);
    for (let i = 0; i < 16; i++) {
      const a = hash1(i, 41) * TAU;
      const mush = mushroom(capMat);
      mush.position.set(Math.cos(a) * (2.32 + hash1(i, 43) * 0.35), 0, Math.sin(a) * (2.32 + hash1(i, 43) * 0.35));
      mush.rotation.set((hash1(i, 44) - 0.5) * 0.4, 0, (hash1(i, 45) - 0.5) * 0.4);
      mush.scale.setScalar(0.6 + hash1(i, 42) * 1.3);
      S.scene.add(mush);
    }
    for (let i = 0; i < 9; i++) {
      const a = hash1(i, 61) * TAU;
      const rock = new THREE.Mesh(rockGeometry(i + 2, 1), S.mat.matte("#2c3128"));
      rock.position.set(Math.cos(a) * 2.2, 0.02, Math.sin(a) * 2.2);
      rock.scale.setScalar(0.13 + hash1(i, 62) * 0.2);
      rock.castShadow = rock.receiveShadow = true;
      S.scene.add(rock);
    }
    const poolLight = new THREE.PointLight("#5fe83a", 0, 8, 1.7);
    poolLight.position.set(0, 0.7, 0.4);
    S.scene.add(poolLight);
    // 上昇する胞子
    const spores = createSprites(SPORES, "glow", { additive: true });
    S.track(spores);
    S.scene.add(spores);
    const sporeColor = new THREE.Color("#8cff5a");
    const at = new THREE.Vector3();
    S.camera.fov = 38;
    S.camera.position.set(0.6, 2.3, 5.6);
    S.target.set(0, 0.95, -0.3);
    const u = poolMat.uniforms as Record<string, THREE.IUniform<number>>;
    return {
      update(t, on) {
        for (const m of [poolMat, ...fogMats]) {
          const mu = m.uniforms as Record<string, THREE.IUniform<number>>;
          mu.uTime!.value = t;
          mu.uOn!.value = on ? 1 : 0;
          mu.uDensity!.value = u.uDensity!.value;
        }
        const breathe = 0.75 + 0.25 * Math.sin((t / LOOP) * TAU * 2);
        poolLight.intensity = on ? 10 * u.uDensity!.value * breathe : 0;
        spores.visible = on;
        if (on) {
          for (let i = 0; i < SPORES; i++) {
            const a = hash1(i, 51) * TAU + (t / LOOP) * TAU;
            const r = 0.3 + hash1(i, 52) * 1.9;
            const rise = mod(hash1(i, 53) * 2.6 + t * (2.6 / LOOP) * 2, 2.6);
            at.set(Math.cos(a) * r, 0.15 + rise, Math.sin(a) * r * 0.8);
            spores.put(i, at, 0.025 + 0.04 * hash1(i, 54), sporeColor, Math.min(1, rise * 3, (2.6 - rise) * 1.5));
          }
          spores.done();
        }
      },
      hud(t, on) {
        const breathe = 0.75 + 0.25 * Math.sin((t / LOOP) * TAU * 2);
        return {
          tag: on ? "立ちのぼる毒霧" : "霧のない沼",
          lines: [
            `t ${fmt.sec(mod(t, LOOP))} / ${LOOP}s`,
            on ? `density ${fmt.num(u.uDensity!.value, 2)} · 呼吸 ${fmt.pct(breathe)} · 胞子 ${SPORES}` : "毒気なし",
          ],
        };
      },
      select: [pool],
      uniforms: [
        { key: "uDensity", label: "霧の濃さ", min: 0, max: 1, step: 0.01, value: 0.85, digits: 2, apply: (v) => (u.uDensity!.value = v) },
      ],
    };
  },
};
export default demo;
