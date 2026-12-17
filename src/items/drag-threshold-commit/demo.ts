/* 閾値による確定と取消。比較の off は「少しの移動で即確定」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createDragThresholdCommit } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 10;
const demo: Demo = {
  id: "drag-threshold-commit",
  still: 3.50,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    const subject = createDragThresholdCommit();
    S.scene.add(subject.group);
    const mark = S.props.mark(2.45, "teal");
    S.scene.add(mark);
    S.camera.fov = 36;
    S.camera.position.set(-4.55, 3.97, 7.02);
    S.target.set(-0.9, 1.2, 0);
    addDiagram(S.scene, { title: "閾値で確定と取消", kind: "timeline", off: "少しの移動で即確定", on: "閾値超えで確定、未満は復帰", note: "|dx|>thr ? commit : revert", seed: 137 }, [-2.35, 2.0, -1.1], 0.38);
    return {
      update(t, on) {
        subject.update(t, on);
      },
      hud(t, on) {
        const ph = ((t / LOOP) % 1 + 1) % 1;
        return {
          tag: on ? "閾値を超えたら確定、未満は復帰" : "少しの移動で即確定",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 73 · freq 10 · cycles 4`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
