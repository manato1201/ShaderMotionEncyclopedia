/* オプティカルフロー補間(中間フレーム生成)。比較の off は「低フレームレートでカクつく」、on は「中間の姿勢が補われて滑らか」。実物の場面で見せる。 */
import * as THREE from "three";
import { createSubject, LOOP } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "frame-interpolation-optical-flow",
  still: 1.6,
  setup(S) {
    S.studio({ floor: "plain", focus: new THREE.Vector3(0, 1.1, 0) });
    const subject = createSubject();
    S.scene.add(subject.group);

    S.camera.fov = 38;
    S.camera.position.set(0, 1.8, 6.4);
    S.target.set(0, 1.05, 0);
    void LOOP;
    return {
      update(t, on) { subject.update(t, on); },
      hud(t, on) { return subject.hud(t, on); },

    };
  },
};
export default demo;
