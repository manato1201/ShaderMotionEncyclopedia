/* 周回する粒の群れ(殻状の軌道)。比較の off は「止まった殻状の分布」、on は「内側ほど速く回る軌道」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { createSwarmOrbitParticlesMaterial, createSwarmOrbitParticlesMesh } from "./three";
import type { Demo } from "../../demos/types";

const COUNT = 900;

const demo: Demo = {
  id: "swarm-orbit-particles",
  still: 1.5,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -35, keyElevation: 46, focus: new THREE.Vector3(0, 1.3, 0) });
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.2, 40, 28), S.mat.glow("violet", 2.6));
    core.position.y = 1.5;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.28, 0.012, 8, 128), S.mat.glow("violet", 1.4));
    ring.rotation.x = Math.PI / 2.4;
    ring.position.y = 1.5;
    const ped = S.props.pedestal(0.55, 0.4, "violet");
    S.scene.add(core, ring, ped);
    const mat = studio.bind(S.track(createSwarmOrbitParticlesMaterial()));
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;
    const main = S.track(createSwarmOrbitParticlesMesh(mat, COUNT));
    S.scene.add(main);

    S.camera.fov = 34;
    S.camera.position.set(2.8, 2.4, 4.4);
    S.target.set(0, 1.45, 0);

    return {
      update(t, on) {
        u.uTime!.value = t;
        u.uOn!.value = on ? 1 : 0;

      },
      hud(_t, on) {
        return {
          tag: on ? "内側ほど速く回る軌道" : "止まった殻状の分布",
          lines: [
            `回転倍率 ${fmt.num(u.uSpin!.value)} · 粒径 ${fmt.num(u.uSize!.value, 3)}m · 900 粒`,
            on ? `角速度 内側 ${fmt.num(1.047 * u.uSpin!.value)} · 外側 ${fmt.num(0.524 * u.uSpin!.value)} rad/s` : "回転なし · 殻状の分布",
          ],
        };
      },
      uniforms: [
        { key: "uSpin", label: "回転の速さの倍率", min: 0.0, max: 2.0, step: 0.01, value: 1.0, digits: 2, apply: (v) => (u.uSpin!.value = v) },
        { key: "uSize", label: "粒の大きさ(m)", min: 0.01, max: 0.035, step: 0.001, value: 0.02, unit: "m", digits: 3, apply: (v) => (u.uSize!.value = v) },
      ],
    };
  },
};
export default demo;
