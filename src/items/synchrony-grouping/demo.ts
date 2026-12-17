/* 同期発火による群化。比較の off は「近くの要素が群になる」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createSynchronyGrouping } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 5;
const demo: Demo = {
  id: "synchrony-grouping",
  still: 1.75,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    const subject = createSynchronyGrouping();
    subject.group.scale.setScalar(1.12);
    S.scene.add(subject.group);
    const mark = S.props.mark(2.45, "teal");
    S.scene.add(mark);
    addDiagram(S.scene, { title: "同期発火による群化", kind: "cycle", off: "近くの要素が群になる", on: "同時発光が群になる", note: "同時性が近接に勝つ", seed: 487 }, [-1.55, 2.15, 1.35], -0.35).scale.setScalar(0.55);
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
          tag: on ? "同時に光る要素が群になる" : "近くの要素が群になる",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 40 · freq 4 · cycles 2`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
