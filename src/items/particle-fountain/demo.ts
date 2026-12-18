/* 噴水の粒子(放物線で飛んで落ちる)。比較の off は「まっすぐ上がって消える」、on は「放物線で飛んで落ちる」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { createParticleFountainMaterial, createParticleFountainMesh } from "./three";
import { basin } from "../../kit/dressing";
import { createWaterMaterial } from "../../kit/water";
import type { Demo } from "../../demos/types";

const COUNT = 1400;

const demo: Demo = {
  id: "particle-fountain",
  still: 1.2,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -35, keyElevation: 46, floor: "plain", focus: new THREE.Vector3(0, 1.3, 0) });
    const water = S.track(createWaterMaterial({ rain: 0.8, wave: 0.7, radius: 1.27, loop: 6, shallow: "#1d7a80" }));
    const surface = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.6), water);
    surface.rotation.x = -Math.PI / 2;
    surface.position.y = 0.66;
    S.scene.add(basin(1.3, 0.6), surface);
    const nozzle = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.34, 32), S.mat.chrome());
    nozzle.position.y = 0.72;
    nozzle.castShadow = true;
    S.scene.add(nozzle);
    const mat = studio.bind(S.track(createParticleFountainMaterial()));
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;
    const main = S.track(createParticleFountainMesh(mat, COUNT));
    S.scene.add(main);

    S.camera.fov = 34;
    S.camera.position.set(2.4, 2.2, 4.6);
    S.target.set(0, 1.15, 0);

    return {
      update(t, on) {
        u.uTime!.value = t;
        water.uniforms.uTime.value = t;
        u.uOn!.value = on ? 1 : 0;

      },
      hud(_t, on) {
        return {
          tag: on ? "放物線で飛んで落ちる" : "まっすぐ上がって消える",
          lines: [
            `高さ倍率 ${fmt.num(u.uHeight!.value)} · 半径倍率 ${fmt.num(u.uSpread!.value)} · 1400 粒`,
            on ? "y = 4H·age(1−age) · r = R·age" : "y = H·age · r = 0.03",
          ],
        };
      },
      uniforms: [
        { key: "uHeight", label: "噴き上がる高さの倍率", min: 0.5, max: 1.4, step: 0.01, value: 1.0, digits: 2, apply: (v) => (u.uHeight!.value = v) },
        { key: "uSpread", label: "着水半径の倍率", min: 0.4, max: 1.6, step: 0.01, value: 1.0, digits: 2, apply: (v) => (u.uSpread!.value = v) },
      ],
    };
  },
};
export default demo;
