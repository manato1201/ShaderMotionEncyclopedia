/* 毒霧。毒の沼から緑の霧が立ちのぼり、枯れ木と岩の間を漂う。
   比較の off は「霧のない沼」(くすんだ灰緑)。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU, hash1, mod } from "../../kit/math";
import { LOOP, createPoisonMaterial } from "./three";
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
      const tree = new THREE.Group();
      const bark = S.mat.matte("#2c2a24");
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.12, 2.2, 10), bark);
      trunk.position.y = 1.1;
      trunk.rotation.z = 0.12 * s;
      tree.add(trunk);
      for (const [rz, y] of [[0.85, 1.8], [-0.65, 2.0]] as const) {
        const branch = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.035, 0.95, 8), bark);
        branch.position.set(Math.sin(rz) * 0.4, y, 0);
        branch.rotation.z = rz;
        tree.add(branch);
      }
      tree.position.set(x, 0, z);
      tree.scale.setScalar(s);
      tree.traverse((c) => { if ((c as THREE.Mesh).isMesh) c.castShadow = true; });
      S.scene.add(tree);
    }
    for (let i = 0; i < 7; i++) {
      const a = hash1(i, 41) * TAU;
      const mush = new THREE.Group();
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, 0.16, 10), S.mat.ceramic("#cfd4c2"));
      stem.position.y = 0.08;
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.11, 18, 10, 0, TAU, 0, Math.PI / 2), S.mat.glow("#69e84a", 0.9));
      cap.position.y = 0.15;
      mush.add(stem, cap);
      mush.position.set(Math.cos(a) * 2.45, 0, Math.sin(a) * 2.45);
      mush.scale.setScalar(0.8 + hash1(i, 42) * 0.9);
      S.scene.add(mush);
    }
    const poolLight = new THREE.PointLight("#5fe83a", 0, 8, 1.7);
    poolLight.position.set(0, 0.7, 0.4);
    S.scene.add(poolLight);
    // 上昇する胞子
    const sporePos = new Float32Array(SPORES * 3);
    const sporeGeo = new THREE.BufferGeometry();
    sporeGeo.setAttribute("position", new THREE.BufferAttribute(sporePos, 3));
    const spores = new THREE.Points(sporeGeo, new THREE.PointsMaterial({
      color: "#a8ff7a", size: 0.04, transparent: true, opacity: 0.8, depthWrite: false,
    }));
    spores.frustumCulled = false;
    S.scene.add(spores);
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
            sporePos.set([
              Math.cos(a) * r,
              0.15 + mod(hash1(i, 53) * 2.6 + t * (2.6 / LOOP) * 2, 2.6),
              Math.sin(a) * r * 0.8,
            ], i * 3);
          }
          sporeGeo.attributes.position!.needsUpdate = true;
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
