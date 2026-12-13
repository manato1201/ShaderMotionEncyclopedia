/* 火花の粒子(跳ねてちらつく)。比較の off は「跳ねずに沈む・ちらつきなし」、on は「跳ね返ってちらつく」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { createParticleSparksMaterial, createParticleSparksMesh } from "./three";
import type { Demo } from "../../demos/types";

const COUNT = 700;

const demo: Demo = {
  id: "particle-sparks",
  still: 0.7,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -35, keyElevation: 46, focus: new THREE.Vector3(0, 1.3, 0) });
    const block = S.props.block(1.7, 0.62, 1.1, S.mat.matte("graphite"));
    const hot = new THREE.Mesh(new THREE.SphereGeometry(0.09, 24, 18), S.mat.glow("amber", 3.2));
    hot.position.y = 1.02;
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.9, 12), S.mat.metal("stone"));
    rod.rotation.z = 0.7;
    rod.position.set(0.28, 1.18, 0);
    S.scene.add(block, hot, rod, S.props.mark(1.45, "amber"));
    const mat = studio.bind(S.track(createParticleSparksMaterial()));
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;
    const main = S.track(createParticleSparksMesh(mat, COUNT));
    S.scene.add(main);

    S.camera.fov = 34;
    S.camera.position.set(2.5, 2.0, 4.4);
    S.target.set(0, 1.0, 0);

    return {
      update(t, on) {
        u.uTime!.value = t;
        u.uOn!.value = on ? 1 : 0;

      },
      hud(_t, on) {
        return {
          tag: on ? "跳ね返ってちらつく" : "跳ねずに沈む・ちらつきなし",
          lines: [
            `重力 ${fmt.num(u.uGravity!.value, 1)} · 初速倍率 ${fmt.num(u.uSpeed!.value)} · 700 粒`,
            on ? "跳ね返り 0.45 倍 · ちらつき 24Hz" : "跳ね返りなし · 明るさは滑らかに低下",
          ],
        };
      },
      uniforms: [
        { key: "uGravity", label: "重力の強さ", min: 2.4, max: 5.0, step: 0.1, value: 3.6, digits: 1, apply: (v) => (u.uGravity!.value = v) },
        { key: "uSpeed", label: "初速の倍率", min: 0.6, max: 1.5, step: 0.01, value: 1.0, digits: 2, apply: (v) => (u.uSpeed!.value = v) },
      ],
    };
  },
};
export default demo;
