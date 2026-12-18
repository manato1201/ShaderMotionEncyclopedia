/* 火花の粒子(跳ねてちらつく)。比較の off は「跳ねずに沈む・ちらつきなし」、on は「跳ね返ってちらつく」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { createParticleSparksMaterial, createParticleSparksMesh } from "./three";
import { anvil } from "../../kit/dressing";
import type { Demo } from "../../demos/types";

const COUNT = 700;

const demo: Demo = {
  id: "particle-sparks",
  still: 0.7,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -35, keyElevation: 46, floor: "plain", focus: new THREE.Vector3(0, 1.3, 0) });
    // 作業台の上に小さな金床と、熱した鉄片と槌
    const bench = S.props.block(1.9, 0.1, 1.25, S.mat.matte("#4b3321"));
    bench.position.y = 0.52;
    for (const [x, z] of [[-0.82, -0.5], [0.82, -0.5], [-0.82, 0.5], [0.82, 0.5]] as const) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.53, 0.11), S.mat.matte("#3a2718"));
      leg.position.set(x, 0.265, z);
      leg.castShadow = true;
      S.scene.add(leg);
    }
    const iron = anvil(0.6);
    iron.scale.setScalar(0.6);
    iron.position.y = 0.62;
    const hot = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.045, 0.07), S.mat.glow("amber", 2.4));
    hot.position.set(-0.04, 1.0, 0);
    const tongs = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.028, 0.045), S.mat.metal("graphite"));
    tongs.position.set(-0.47, 1.0, 0);
    const hammer = new THREE.Group();
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.24, 0.13), S.mat.metal("stone"));
    const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.028, 0.62, 12), S.mat.matte("#7a5230"));
    grip.rotation.z = -Math.PI / 2;
    grip.position.x = 0.34;
    hammer.add(head, grip);
    hammer.position.set(0.12, 1.3, 0);
    hammer.rotation.z = 0.55;
    hammer.traverse((o) => (o.castShadow = true));
    S.scene.add(bench, iron, hot, tongs, hammer);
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
