/* 落ち葉の粒子(ひらひらと舞い落ちる)。比較の off は「水平のまま落ちる板」、on は「回りながら舞い落ちる葉」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { createParticleLeavesMaterial, createParticleLeavesMesh } from "./three";
import type { Demo } from "../../demos/types";

const COUNT = 240;

const demo: Demo = {
  id: "particle-leaves",
  still: 2.6,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -35, keyElevation: 46, focus: new THREE.Vector3(0, 1.3, 0) });
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.14, 2.2, 16), S.mat.matte("graphite"));
    trunk.position.set(-1.35, 1.1, -0.5);
    trunk.rotation.z = 0.08;
    const canopy = new THREE.Mesh(new THREE.SphereGeometry(0.95, 40, 28), S.mat.matte("#8a5a2e"));
    canopy.scale.set(1.15, 0.8, 1);
    canopy.position.set(-1.35, 2.75, -0.5);
    const pile = new THREE.Mesh(new THREE.SphereGeometry(1.3, 48, 24), S.mat.matte("#8a5a2e"));
    pile.scale.set(1, 0.13, 1);
    pile.position.set(0.6, 0, 0.3);
    trunk.castShadow = canopy.castShadow = pile.receiveShadow = true;
    S.scene.add(trunk, canopy, pile);
    const mat = studio.bind(S.track(createParticleLeavesMaterial()));
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;
    const main = S.track(createParticleLeavesMesh(mat, COUNT));
    S.scene.add(main);

    S.camera.fov = 36;
    S.camera.position.set(2.7, 2.0, 4.9);
    S.target.set(0, 1.5, 0);

    return {
      update(t, on) {
        u.uTime!.value = t;
        u.uOn!.value = on ? 1 : 0;

      },
      hud(_t, on) {
        return {
          tag: on ? "回りながら舞い落ちる葉" : "水平のまま落ちる板",
          lines: [
            `回転倍率 ${fmt.num(u.uFlutter!.value)} · 横揺れ倍率 ${fmt.num(u.uSway!.value)} · 240 葉`,
            on ? `回転 ${fmt.num(2 * u.uFlutter!.value, 1)} 周 / 寿命 · 横揺れ ${fmt.num(0.35 * u.uSway!.value)}m` : "回転なし · 横揺れなし",
          ],
        };
      },
      uniforms: [
        { key: "uFlutter", label: "回転の速さの倍率", min: 0.0, max: 2.0, step: 0.01, value: 1.0, digits: 2, apply: (v) => (u.uFlutter!.value = v) },
        { key: "uSway", label: "横揺れの大きさの倍率", min: 0.0, max: 2.0, step: 0.01, value: 1.0, digits: 2, apply: (v) => (u.uSway!.value = v) },
      ],
    };
  },
};
export default demo;
