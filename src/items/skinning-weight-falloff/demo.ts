/* スキニングウェイト(関節の滑らかな曲がり)。比較の off は「影響が急に切り替わり段差が出る」、on は「影響が滑らかに移り変わる」。実物の場面で見せる。 */
import * as THREE from "three";
import { createSubject, LOOP } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "skinning-weight-falloff",
  still: 4.0,
  setup(S) {
    S.studio({ floor: "plain", focus: new THREE.Vector3(0, 1.1, 0) });
    const subject = createSubject();
    S.scene.add(subject.group);

    S.camera.fov = 38;
    S.camera.position.set(1.3, 1.8, 4.0);
    S.target.set(0.1, 1.28, 0);
    void LOOP;
    return {
      update(t, on) { subject.update(t, on); },
      hud(t, on) { return subject.hud(t, on); },

    };
  },
};
export default demo;
