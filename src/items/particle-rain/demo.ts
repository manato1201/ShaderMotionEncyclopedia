/* 雨の粒子(風で斜めに落ちる筋)。比較の off は「まっすぐ落ちる短い筋」、on は「風で斜めに落ちる長い筋」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { createParticleRainMaterial, createParticleRainMesh } from "./three";
import type { Demo } from "../../demos/types";

const COUNT = 1600;

const demo: Demo = {
  id: "particle-rain",
  still: 1.5,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -35, keyElevation: 46, focus: new THREE.Vector3(0, 1.3, 0) });
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.9, 16), S.mat.metal("graphite"));
    pole.position.y = 0.95;
    const canopy = new THREE.Mesh(new THREE.ConeGeometry(0.95, 0.42, 48), S.mat.ceramic("bone"));
    canopy.position.y = 2.05;
    const puddle = new THREE.Mesh(new THREE.CircleGeometry(1.15, 64), S.mat.plastic("#9fd8ff"));
    puddle.rotation.x = -Math.PI / 2;
    puddle.position.y = 0.012;
    pole.castShadow = canopy.castShadow = true;
    S.scene.add(pole, canopy, puddle, S.props.mark(1.7, "teal"));
    const mat = studio.bind(S.track(createParticleRainMaterial()));
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;
    const main = S.track(createParticleRainMesh(mat, COUNT));
    S.scene.add(main);

    S.camera.fov = 36;
    S.camera.position.set(2.8, 2.0, 5.0);
    S.target.set(0, 1.45, 0);

    return {
      update(t, on) {
        u.uTime!.value = t;
        u.uOn!.value = on ? 1 : 0;

      },
      hud(_t, on) {
        return {
          tag: on ? "風で斜めに落ちる長い筋" : "まっすぐ落ちる短い筋",
          lines: [
            `横ずれ ${fmt.num(on ? u.uSlant!.value : 0)}m · 筋 ${fmt.num(on ? u.uStreak!.value : 0.08)}m · 1600 粒`,
            on ? "傾き atan(0.55 / 3.0) = 10.4°" : "傾き 0° · 筋 0.08m",
          ],
        };
      },
      uniforms: [
        { key: "uSlant", label: "寿命の間に横へ流れる量(m)", min: 0.0, max: 1.0, step: 0.01, value: 0.55, unit: "m", digits: 2, apply: (v) => (u.uSlant!.value = v) },
        { key: "uStreak", label: "筋の長さ(m)", min: 0.08, max: 0.4, step: 0.01, value: 0.22, unit: "m", digits: 2, apply: (v) => (u.uStreak!.value = v) },
      ],
    };
  },
};
export default demo;
