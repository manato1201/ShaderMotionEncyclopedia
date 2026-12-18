/* 対称模様(壁紙パターン)。比較の off は「対称性のないモチーフの散らかり」、on は「鏡映と回転で広がる全面模様」。実物の場面で見せる。 */
import * as THREE from "three";
import { createSubject, LOOP } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "wallpaper-symmetry-groups",
  still: 1.4,
  setup(S) {
    S.studio({ floor: "none", focus: new THREE.Vector3(0, 1.85, 0) });
    const subject = createSubject();
    S.scene.add(subject.group);

    S.camera.fov = 38;
    S.camera.position.set(0, 1.85, 5.2);
    S.target.set(0, 1.85, 0);
    void LOOP;
    return {
      update(t, on) { subject.update(t, on); },
      hud(t, on) { return subject.hud(t, on); },

    };
  },
};
export default demo;
