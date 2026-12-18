/* 持ち物の追従先切替(手から机へ)。比較の off は「切替の瞬間にカップが跳ぶ」、on は「切替時もその場に留まる」。実物の場面で見せる。 */
import * as THREE from "three";
import { createSubject, LOOP } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "parent-constraint-space-switch",
  still: 4.0,
  setup(S) {
    S.studio({ floor: "plain", focus: new THREE.Vector3(0, 1.1, 0) });
    const subject = createSubject();
    S.scene.add(subject.group);

    S.camera.fov = 38;
    S.camera.position.set(0.35, 1.85, 4.9);
    S.target.set(0, 1.15, 0);
    void LOOP;
    return {
      update(t, on) { subject.update(t, on); },
      hud(t, on) { return subject.hud(t, on); },

    };
  },
};
export default demo;
