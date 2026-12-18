/* 歩行の足裏ローリング(踵から爪先へ)。比較の off は「足首だけで回して爪先が滑る」、on は「支点が踵から爪先へ移る」。実物の場面で見せる。 */
import * as THREE from "three";
import { createSubject, LOOP } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "reverse-foot-roll-pivot",
  still: 1.1,
  setup(S) {
    S.studio({ floor: "plain", focus: new THREE.Vector3(0, 1.1, 0) });
    const subject = createSubject();
    S.scene.add(subject.group);

    S.camera.fov = 38;
    S.camera.position.set(3.4, 1.7, 4.8);
    S.target.set(0, 0.85, 0);
    void LOOP;
    return {
      update(t, on) { subject.update(t, on); },
      hud(t, on) { return subject.hud(t, on); },

    };
  },
};
export default demo;
