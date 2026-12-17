/* 掴む前に手の形が決まる。比較の off は「触れてから指を開く」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createReachGraspPreshaping } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 10;
const demo: Demo = {
  id: "reach-grasp-preshaping",
  still: 3.50,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    addDiagram(S.scene, { title: "掴む前の手の形", kind: "path", off: "触れてから開く", on: "接近中に開き用意", note: "開き幅∝対象幅 到達前に最大", seed: 389 }, [-1.55, 2.26, 0.3], 0.3).scale.setScalar(0.58);
    const subject = createReachGraspPreshaping();
    subject.group.scale.setScalar(1.12);
    S.scene.add(subject.group);
    const mark = S.props.mark(2.45, "teal");
    S.scene.add(mark);
    S.camera.fov = 36;
    S.camera.position.set(-2.3, 2.7, 4.7);
    S.target.set(0, 1.05, 0);
    return {
      update(t, on) {
        subject.update(t, on);
      },
      hud(t, on) {
        const ph = ((t / LOOP) % 1 + 1) % 1;
        return {
          tag: on ? "近づく間に開きが用意される" : "触れてから指を開く",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 60 · freq 15 · cycles 4`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
