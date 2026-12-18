/* 雨の粒子(風で斜めに落ちる筋)。比較の off は「まっすぐ落ちる短い筋」、on は「風で斜めに落ちる長い筋」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { createParticleRainMaterial, createParticleRainMesh } from "./three";
import { umbrella } from "../../kit/dressing";
import { createWaterMaterial } from "../../kit/water";
import type { Demo } from "../../demos/types";

const COUNT = 1600;

const demo: Demo = {
  id: "particle-rain",
  still: 1.5,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -35, keyElevation: 46, floor: "plain", focus: new THREE.Vector3(0, 1.3, 0) });
    const brolly = umbrella();
    brolly.position.set(0, 1.75, 0);
    brolly.rotation.y = 0.35;
    const water = S.track(createWaterMaterial({ rain: 1, wave: 0.35, radius: 1.5, loop: 6 }));
    const puddle = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 3.2), water);
    puddle.rotation.x = -Math.PI / 2;
    puddle.position.y = 0.012;
    S.scene.add(brolly, puddle);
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
        water.uniforms.uTime.value = t;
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
