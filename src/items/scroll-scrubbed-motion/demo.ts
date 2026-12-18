/* スクロール連動UI(送る量で場面が進む)。比較の off は「時間で勝手に進む」、on は「スクロール量に進行が追従する」。実物の場面で見せる。 */
import * as THREE from "three";
import { createSubject, LOOP } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "scroll-scrubbed-motion",
  still: 1.25,
  setup(S) {
    S.studio({ floor: "plain", focus: new THREE.Vector3(0, 1.1, 0) });
    const subject = createSubject();
    S.scene.add(subject.group);

    S.camera.fov = 42;
    S.camera.position.set(0.35, 2.05, 5.6);
    S.target.set(0.1, 1.95, 0);
    void LOOP;
    return {
      update(t, on) { subject.update(t, on); },
      hud(t, on) { return subject.hud(t, on); },

    };
  },
};
export default demo;
