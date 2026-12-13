/* 雪の粒子(揺れながらゆっくり落ちる)。比較の off は「まっすぐ落ちる粒」、on は「揺れながら落ちる粒」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { createParticleSnowfallMaterial, createParticleSnowfallMesh } from "./three";
import type { Demo } from "../../demos/types";

const COUNT = 1200;

const demo: Demo = {
  id: "particle-snowfall",
  still: 2.4,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -35, keyElevation: 46, focus: new THREE.Vector3(0, 1.3, 0) });
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.1, 0.7, 16), S.mat.matte("graphite"));
    trunk.position.set(-0.9, 0.35, -0.3);
    const pineA = new THREE.Mesh(new THREE.ConeGeometry(0.75, 1.5, 32), S.mat.matte("#2e5d4f"));
    pineA.position.set(-0.9, 1.35, -0.3);
    const pineB = new THREE.Mesh(new THREE.ConeGeometry(0.5, 1.1, 32), S.mat.matte("#2e5d4f"));
    pineB.position.set(-0.9, 2.1, -0.3);
    const mound = new THREE.Mesh(new THREE.SphereGeometry(1.5, 48, 24), S.mat.ceramic("bone"));
    mound.scale.set(1, 0.16, 1);
    mound.position.set(0.5, 0, 0.2);
    trunk.castShadow = pineA.castShadow = pineB.castShadow = mound.receiveShadow = true;
    S.scene.add(trunk, pineA, pineB, mound);
    const mat = studio.bind(S.track(createParticleSnowfallMaterial()));
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;
    const main = S.track(createParticleSnowfallMesh(mat, COUNT));
    S.scene.add(main);

    S.camera.fov = 36;
    S.camera.position.set(2.6, 2.1, 5.0);
    S.target.set(0, 1.5, 0);

    return {
      update(t, on) {
        u.uTime!.value = t;
        u.uOn!.value = on ? 1 : 0;

      },
      hud(_t, on) {
        return {
          tag: on ? "揺れながら落ちる粒" : "まっすぐ落ちる粒",
          lines: [
            `揺れ倍率 ${fmt.num(u.uSway!.value)} · 粒径 ${fmt.num(u.uSize!.value, 3)}m · 1200 粒`,
            on ? "x += amp·sin(4π·age + 位相) · amp 0.09〜0.27m" : "揺れなし · 落下のみ",
          ],
        };
      },
      uniforms: [
        { key: "uSway", label: "揺れの大きさの倍率", min: 0.0, max: 2.0, step: 0.01, value: 1.0, digits: 2, apply: (v) => (u.uSway!.value = v) },
        { key: "uSize", label: "粒の大きさ(m)", min: 0.012, max: 0.045, step: 0.001, value: 0.026, unit: "m", digits: 3, apply: (v) => (u.uSize!.value = v) },
      ],
    };
  },
};
export default demo;
