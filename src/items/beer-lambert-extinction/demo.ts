/* 霧・水の中で光が指数的に弱まる(ベール・ランベルト)。比較の off は「線形に暗くなり途中で消える」、on は「指数減衰で滑らかに沈む」。実物の場面で見せる。 */
import * as THREE from "three";
import { createSubject, LOOP } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "beer-lambert-extinction",
  still: 3.5,
  setup(S) {
    S.studio({ floor: "plain", fogNear: 8, fogFar: 26, focus: new THREE.Vector3(0, 1.2, -2) });
    const subject = createSubject();
    S.scene.add(subject.group);

    S.camera.fov = 38;
    S.camera.position.set(2.6, 2.0, 6.8);
    S.target.set(0, 1.2, -2.2);
    void LOOP;
    return {
      update(t, on) { subject.update(t, on); },
      hud(t, on) { return subject.hud(t, on); },

    };
  },
};
export default demo;
