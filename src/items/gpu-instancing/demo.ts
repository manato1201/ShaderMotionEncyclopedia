/* GPUインスタンシング。同じ松の木 400 本を 1 回の描画で森にし、風で揺らす。
   比較の off は「配置なし」(全て原点に重なって 1 本に見える)。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU, mod } from "../../kit/math";
import { LOOP, TREES, createInstancingMaterial } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "gpu-instancing",
  still: 1.0,
  setup(S) {
    const studio = S.studio({ floor: "plain", keyAzimuth: -35, keyElevation: 48, keyIntensity: 2.4, rim: 0.8, env: 0.3, fogNear: 10, fogFar: 30, focus: new THREE.Vector3(0, 1, -1) });
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(26, 18), S.mat.matte("#2c3a2a"));
    ground.rotation.x = -Math.PI / 2;
    ground.position.set(0, 0.01, -1);
    ground.receiveShadow = true;
    S.scene.add(ground);
    // 幹と樹冠をそれぞれ 1 回のインスタンス描画で
    const trunkMat = studio.bind(createInstancingMaterial(0));
    const crownMat = studio.bind(createInstancingMaterial(1));
    const trunkGeo = new THREE.CylinderGeometry(0.035, 0.06, 0.55, 7);
    trunkGeo.translate(0, 0.27, 0);
    const crownGeo = new THREE.ConeGeometry(0.34, 1.15, 9);
    crownGeo.translate(0, 1.05, 0);
    const m4 = new THREE.Matrix4();
    const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, TREES);
    const crowns = new THREE.InstancedMesh(crownGeo, crownMat, TREES);
    for (let i = 0; i < TREES; i++) { trunks.setMatrixAt(i, m4); crowns.setMatrixAt(i, m4); }
    trunks.frustumCulled = false;
    crowns.frustumCulled = false;
    S.track(trunks);
    S.track(crowns);
    S.scene.add(trunks, crowns);
    // 手前の岩と切り株(大きさの目安)
    const stump = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 0.3, 14), S.mat.matte("#6b5238"));
    stump.position.set(1.9, 0.15, 2.2);
    stump.castShadow = true;
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.4, 0), S.mat.matte("#5c625f"));
    rock.position.set(-2.2, 0.25, 2.0);
    rock.castShadow = true;
    S.scene.add(stump, rock);
    S.camera.fov = 40;
    S.camera.position.set(3.6, 4.4, 8.6);
    S.target.set(0, 0.5, -1.4);
    const u = crownMat.uniforms as Record<string, THREE.IUniform<number>>;
    return {
      update(t, on) {
        for (const m of [trunkMat, crownMat]) {
          const mu = m.uniforms as Record<string, THREE.IUniform<number>>;
          mu.uTime!.value = t;
          mu.uOn!.value = on ? 1 : 0;
          mu.uWind!.value = u.uWind!.value;
        }
      },
      hud(t, on) {
        const sway = Math.sin((t / LOOP) * TAU * 2);
        return {
          tag: on ? "400 本の森(1 回の描画)" : "配置なし(1 本に重なる)",
          lines: [
            `t ${fmt.sec(mod(t, LOOP))} / ${LOOP}s`,
            on ? `木 ${TREES} 本 · 描画 2 回 · 風 ${fmt.num(u.uWind!.value, 2)} · 揺れ ${fmt.num(sway, 2)}` : "インスタンス配置オフ",
          ],
        };
      },
      select: [crowns],
      uniforms: [
        { key: "uWind", label: "風の揺れ", min: 0, max: 2, step: 0.05, value: 1, digits: 2, apply: (v) => (u.uWind!.value = v) },
      ],
    };
  },
};
export default demo;
