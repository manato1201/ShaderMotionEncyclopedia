/* 色収差(画面端で色が離れる)。比較の off は「色が重なって白く見える」、on は「端ほど色が放射方向に離れる」。実物の場面で見せる。 */
import * as THREE from "three";
import { createSubject, LOOP } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "lateral-chromatic-aberration",
  still: 1.2,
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
