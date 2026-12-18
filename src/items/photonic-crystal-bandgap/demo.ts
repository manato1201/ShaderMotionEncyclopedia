/* 構造色(角度で色が変わる蝶の羽)。比較の off は「色素で決まる一定の色」、on は「角度で移る構造色」。実物の場面で見せる。 */
import * as THREE from "three";
import { createSubject, LOOP } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "photonic-crystal-bandgap",
  still: 1.1,
  setup(S) {
    S.studio({ floor: "plain", focus: new THREE.Vector3(0, 1.1, 0) });
    const subject = createSubject();
    S.scene.add(subject.group);

    S.camera.fov = 38;
    S.camera.position.set(0.6, 1.95, 4.7);
    S.target.set(0, 1.5, 0);
    void LOOP;
    return {
      update(t, on) { subject.update(t, on); },
      hud(t, on) { return subject.hud(t, on); },

    };
  },
};
export default demo;
