/* 渦の粒子(回りながら吸い上がる)。比較の off は「回らずに上がる柱」、on は「回りながら絞られる渦」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { createVortexParticlesMaterial, createVortexParticlesMesh } from "./three";
import type { Demo } from "../../demos/types";

const COUNT = 1500;

const demo: Demo = {
  id: "vortex-particles",
  still: 1.6,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -35, keyElevation: 46, focus: new THREE.Vector3(0, 1.3, 0) });
    const ped = S.props.pedestal(1.15, 0.32, "teal");
    const ringA = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.01, 8, 96), S.mat.glow("teal", 1.3));
    ringA.rotation.x = Math.PI / 2;
    ringA.position.y = 1.15;
    const ringB = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.01, 8, 96), S.mat.glow("teal", 1.3));
    ringB.rotation.x = Math.PI / 2;
    ringB.position.y = 2.05;
    S.scene.add(ped, ringA, ringB);
    const mat = studio.bind(S.track(createVortexParticlesMaterial()));
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;
    const main = S.track(createVortexParticlesMesh(mat, COUNT));
    S.scene.add(main);

    S.camera.fov = 34;
    S.camera.position.set(2.9, 2.3, 4.6);
    S.target.set(0, 1.45, 0);

    return {
      update(t, on) {
        u.uTime!.value = t;
        u.uOn!.value = on ? 1 : 0;

      },
      hud(_t, on) {
        return {
          tag: on ? "回りながら絞られる渦" : "回らずに上がる柱",
          lines: [
            `回転倍率 ${fmt.num(u.uSpin!.value)} · 半径倍率 ${fmt.num(u.uRadius!.value)} · 1500 粒`,
            on ? `回転 ${fmt.num(2.2 * u.uSpin!.value, 1)} 周 / 寿命 · 半径 ${fmt.num(1.15 * u.uRadius!.value)}→${fmt.num(0.18 * u.uRadius!.value)}m` : "回転なし · 半径一定",
          ],
        };
      },
      uniforms: [
        { key: "uSpin", label: "回転の速さの倍率", min: 0.0, max: 1.8, step: 0.01, value: 1.0, digits: 2, apply: (v) => (u.uSpin!.value = v) },
        { key: "uRadius", label: "半径の倍率", min: 0.6, max: 1.4, step: 0.01, value: 1.0, digits: 2, apply: (v) => (u.uRadius!.value = v) },
      ],
    };
  },
};
export default demo;
