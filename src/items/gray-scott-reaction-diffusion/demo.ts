/* 反応拡散の斑点模様(グレイ・スコット)。比較の off は「均一な濃度のまま」、on は「斑点が分裂して増える」。実物の場面で見せる。 */
import * as THREE from "three";
import { createSubject, LOOP } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "gray-scott-reaction-diffusion",
  still: 6.4,   // 斑点が分岐して迷路状に面を埋めた頃
  setup(S) {
    S.studio({ floor: "none", focus: new THREE.Vector3(0, 1.95, 0) });
    const subject = createSubject();
    S.scene.add(subject.group);

    S.camera.fov = 38;
    S.camera.position.set(0, 2.0, 6.4);
    S.target.set(0, 1.95, 0);
    void LOOP;
    return {
      update(t, on) { subject.update(t, on); },
      hud(t, on) { return subject.hud(t, on); },

    };
  },
};
export default demo;
