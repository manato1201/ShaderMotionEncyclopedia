/* 泡の粒子(揺れながら浮かび上がる)。比較の off は「不透明な球が上がる」、on は「縁の光る半透明の泡」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { createParticleBubblesMaterial, createParticleBubblesMesh } from "./three";
import type { Demo } from "../../demos/types";

const COUNT = 260;

const demo: Demo = {
  id: "particle-bubbles",
  still: 2.2,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -35, keyElevation: 46, focus: new THREE.Vector3(0, 1.3, 0) });
    const postGeo = new THREE.BoxGeometry(0.05, 3.0, 0.05);
    for (const [px, pz] of [[-1.05, -0.7], [1.05, -0.7], [-1.05, 0.7], [1.05, 0.7]] as const) {
      const post = new THREE.Mesh(postGeo, S.mat.metal("graphite"));
      post.position.set(px, 1.5, pz);
      post.castShadow = true;
      S.scene.add(post);
    }
    const base = S.props.block(2.3, 0.18, 1.6, S.mat.matte("graphite"));
    const topBar = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.05, 0.05), S.mat.glow("teal", 1.6));
    topBar.position.set(0, 3.02, 0.7);
    S.scene.add(base, topBar);
    const mat = studio.bind(S.track(createParticleBubblesMaterial()));
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;
    const main = S.track(createParticleBubblesMesh(mat, COUNT));
    S.scene.add(main);

    S.camera.fov = 36;
    S.camera.position.set(2.7, 2.0, 4.8);
    S.target.set(0, 1.5, 0);

    return {
      update(t, on) {
        u.uTime!.value = t;
        u.uOn!.value = on ? 1 : 0;

      },
      hud(_t, on) {
        return {
          tag: on ? "縁の光る半透明の泡" : "不透明な球が上がる",
          lines: [
            `揺れ倍率 ${fmt.num(u.uWobble!.value)} · 大きさ倍率 ${fmt.num(u.uSize!.value)} · 260 泡`,
            on ? "alpha = 0.10 + 0.75(1−N·V)²" : "alpha 0.95 · 不透明",
          ],
        };
      },
      uniforms: [
        { key: "uWobble", label: "揺れの大きさの倍率", min: 0.0, max: 2.0, step: 0.01, value: 1.0, digits: 2, apply: (v) => (u.uWobble!.value = v) },
        { key: "uSize", label: "泡の大きさの倍率", min: 0.6, max: 1.5, step: 0.01, value: 1.0, digits: 2, apply: (v) => (u.uSize!.value = v) },
      ],
    };
  },
};
export default demo;
