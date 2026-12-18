/* 過焦点距離(近景から遠景までピント)。比較の off は「手前か奥のどちらかがぼける」、on は「近景から遠景まで鮮明」。近景・中景・遠景の絵の層で見せる。 */
import * as THREE from "three";
import { createSubject } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "hyperfocal-distance",
  still: 2.2,
  setup(S) {
    S.studio({ floor: "none", focus: new THREE.Vector3(0, 1.8, 0) });
    const subject = createSubject();
    S.scene.add(subject.group);
    S.camera.fov = 38;
    S.camera.position.set(0, 1.85, 4.9);
    S.target.set(0, 1.8, 0);
    return {
      update(t, on) { subject.update(t, on); },
      hud(t, on) { return subject.hud(t, on); },

    };
  },
};
export default demo;
