/* 表情の立ち上がりと消え方(演技のタイミング)。比較の off は「表情が瞬時に切り替わる」、on は「部位ごとにずれて表情が移る」。実物の場面で見せる。 */
import * as THREE from "three";
import { createSubject, LOOP } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "facial-expression-timing-phases",
  still: 3.4,
  setup(S) {
    S.studio({ floor: "plain", focus: new THREE.Vector3(0, 1.1, 0) });
    const subject = createSubject();
    S.scene.add(subject.group);

    S.camera.fov = 38;
    S.camera.position.set(0, 1.7, 3.7);
    S.target.set(0, 1.45, 0);
    void LOOP;
    return {
      update(t, on) { subject.update(t, on); },
      hud(t, on) { return subject.hud(t, on); },

    };
  },
};
export default demo;
