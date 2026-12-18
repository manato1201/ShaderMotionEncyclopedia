/* 布シミュレーションの硬さ(伸びにくく曲がりやすい)。比較の off は「ゴムのように伸びて垂れる布」、on は「長さを保って折り目が波打つ布」。実物の場面で見せる。 */
import * as THREE from "three";
import { createSubject, LOOP } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "xpbd-cloth-constraints",
  still: 2.4,
  setup(S) {
    S.studio({ floor: "plain", focus: new THREE.Vector3(0, 1.1, 0) });
    const subject = createSubject();
    S.scene.add(subject.group);

    S.camera.fov = 38;
    S.camera.position.set(0.8, 2.0, 6.2);
    S.target.set(0, 1.6, 0);
    void LOOP;
    return {
      update(t, on) { subject.update(t, on); },
      hud(t, on) { return subject.hud(t, on); },

    };
  },
};
export default demo;
