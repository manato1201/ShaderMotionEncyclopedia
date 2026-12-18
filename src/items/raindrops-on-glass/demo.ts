/* ガラスを伝う雨滴。比較の off は「乾いたガラス越しの街明かり」、on は「滴が伝い、背景が滴の中で反転する」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { LOOP, createRaindropsOnGlassMaterial } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "raindrops-on-glass",
  still: 2.5,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -35, keyElevation: 48, focus: new THREE.Vector3(0, 1.2, 0) });

    const mat = studio.bind(S.track(createRaindropsOnGlassMaterial()));
    const pane = new THREE.Mesh(new THREE.PlaneGeometry(4.8, 3.0), mat);
    pane.position.set(0, 1.65, -0.9);
    S.scene.add(pane);
    // 窓枠
    const frameMat = S.mat.matte("graphite");
    const bar = (w: number, h: number, x: number, y: number) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.09), frameMat);
      m.position.set(x, y, -0.86);
      m.castShadow = true;
      S.scene.add(m);
    };
    bar(5.0, 0.14, 0, 3.22); bar(5.0, 0.14, 0, 0.08);
    bar(0.14, 3.28, -2.47, 1.65); bar(0.14, 3.28, 2.47, 1.65);
    bar(0.07, 3.0, 0, 1.65); bar(4.8, 0.07, 0, 1.65);
    const sill = S.props.block(5.2, 0.1, 0.5, S.mat.ceramic("stone"));
    sill.position.set(0, 0, -0.62);
    S.scene.add(sill);

    S.camera.fov = 36;
    S.camera.position.set(0.4, 1.9, 3.6);
    S.target.set(0, 1.6, -0.9);
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;
    return {
      update(t, on) {
        u.uTime!.value = t;
        u.uOn!.value = on ? 1 : 0;

      },
      hud(t, on) {
        return {
          tag: on ? "滴が伝い、背景が滴の中で反転する" : "乾いたガラス越しの街明かり",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s`,
            on ? `雨滴の量 ${fmt.num(u.uAmount!.value)} · 伝う滴 最大 62 個` : "滴 0 個 · 背景そのまま",
          ],
        };
      },
      uniforms: [
        { key: "uAmount", label: "雨滴の量", min: 0, max: 2, step: 0.05, value: 1.0, digits: 2, apply: (v) => (u.uAmount!.value = v) },
      ],
    };
  },
};
export default demo;
