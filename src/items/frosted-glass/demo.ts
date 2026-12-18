/* すりガラス。比較の off は「透明ガラス、向こうがはっきり見える」、on は「形が溶け、色だけが透ける」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { LOOP, createFrostedGlassMaterial } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "frosted-glass",
  still: 3.0,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -35, keyElevation: 48, focus: new THREE.Vector3(0, 1.2, 0) });

    const mat = studio.bind(S.track(createFrostedGlassMaterial()));
    const pane = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 2.7), mat);
    pane.position.set(0, 1.55, -0.6);
    S.scene.add(pane);
    const frameMat = S.mat.ceramic("bone");
    const bar = (w: number, h: number, x: number, y: number) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.1), frameMat);
      m.position.set(x, y, -0.55);
      m.castShadow = true;
      S.scene.add(m);
    };
    bar(3.84, 0.16, 0, 2.98); bar(3.84, 0.16, 0, 0.12);
    bar(0.16, 3.02, -1.88, 1.55); bar(0.16, 3.02, 1.88, 1.55);
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.055, 20, 16), S.mat.chrome());
    knob.position.set(1.55, 1.35, -0.42);
    S.scene.add(knob);
    const plant = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.8, 20), S.mat.ceramic("#2e7d4f"));
    plant.position.set(-2.25, 0.62, 0.55);
    plant.scale.setScalar(1.35);
    plant.castShadow = true;
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.18, 0.34, 24), S.mat.ceramic("#c96f4a"));
    pot.position.set(-2.25, 0.17, 0.55);
    S.scene.add(plant, pot);
    // 手前の赤い花瓶(鮮明な実物)と、ガラス越しに溶けた赤い塊を対比させる
    const vaseFront = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.19, 0.62, 24), S.mat.ceramic("#c22e24"));
    vaseFront.position.set(2.3, 0.31, 0.55);
    vaseFront.castShadow = true;
    S.scene.add(vaseFront);

    S.camera.fov = 36;
    S.camera.position.set(0.65, 1.85, 4.55);
    S.target.set(0, 1.5, -0.6);
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;
    return {
      update(t, on) {
        u.uTime!.value = t;
        u.uOn!.value = on ? 1 : 0;

      },
      hud(t, on) {
        return {
          tag: on ? "形が溶け、色だけが透ける" : "透明ガラス、向こうがはっきり見える",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s`,
            on ? `ぼかし幅 ${fmt.num(0.06 * u.uAmount!.value, 3)} UV · 粒ノイズあり` : "ぼかし 0 · 透明",
          ],
        };
      },
      uniforms: [
        { key: "uAmount", label: "ぼかしの強さ", min: 0, max: 2, step: 0.05, value: 1.0, digits: 2, apply: (v) => (u.uAmount!.value = v) },
      ],
    };
  },
};
export default demo;
