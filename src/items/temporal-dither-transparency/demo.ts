/* 時間ディザの半透明(点滅で薄く見せる)。比較の off は「全体が点滅するだけ」、on は「画素の点滅で中間の濃さになる」。実物の場面で見せる。 */
import * as THREE from "three";
import { createSubject, LOOP } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "temporal-dither-transparency",
  still: 1.6,
  setup(S) {
    S.studio({ floor: "plain", focus: new THREE.Vector3(0, 1.1, 0) });
    const subject = createSubject();
    S.scene.add(subject.group);

    S.camera.fov = 38;
    S.camera.position.set(0.8, 1.8, 5.4);
    S.target.set(0, 1.1, 0);
    void LOOP;
    return {
      update(t, on) { subject.update(t, on); },
      hud(t, on) { return subject.hud(t, on); },

    };
  },
};
export default demo;
