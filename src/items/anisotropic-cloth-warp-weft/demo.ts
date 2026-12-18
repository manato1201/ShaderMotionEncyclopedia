/* 布の伸び方向(縦糸・横糸・バイアス)。比較の off は「全方向に同じ伸び」、on は「斜めだけ伸びて菱形に歪む」。実物の場面で見せる。 */
import * as THREE from "three";
import { createSubject, LOOP } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "anisotropic-cloth-warp-weft",
  still: 2.6,
  setup(S) {
    S.studio({ floor: "plain", focus: new THREE.Vector3(0, 1.1, 0) });
    const subject = createSubject();
    S.scene.add(subject.group);

    S.camera.fov = 38;
    S.camera.position.set(0, 1.9, 6.4);
    S.target.set(0, 1.45, 0);
    void LOOP;
    return {
      update(t, on) { subject.update(t, on); },
      hud(t, on) { return subject.hud(t, on); },

    };
  },
};
export default demo;
