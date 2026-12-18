/* クロマキー合成と緑の色被り除去。比較の off は「緑の縁取りと色被りが残る」、on は「輪郭がきれいに抜けて合成される」。実物の場面で見せる。 */
import * as THREE from "three";
import { createSubject, LOOP } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "chroma-key-spill-suppression",
  still: 3.2,
  setup(S) {
    S.studio({ floor: "plain", focus: new THREE.Vector3(0, 1.3, 0) });
    const subject = createSubject();
    S.scene.add(subject.group);

    S.camera.fov = 38;
    S.camera.position.set(0, 1.75, 5.7);
    S.target.set(0, 1.35, 0);
    void LOOP;
    return {
      update(t, on) { subject.update(t, on); },
      hud(t, on) { return subject.hud(t, on); },

    };
  },
};
export default demo;
