/* 動きコヒーレンスの閾値。比較の off は「ばらばらで流れが読めない」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createMotionCoherenceThreshold } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 8;
const demo: Demo = {
  id: "motion-coherence-threshold",
  still: 2.80,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    const subject = createMotionCoherenceThreshold();
    S.scene.add(subject.group);
    const mark = S.props.mark(2.45, "teal");
    S.scene.add(mark);
    addDiagram(S.scene, { title: "動きコヒーレンスの閾値", kind: "distribution", off: "ばらばらで流れ不明", on: "割合超え流れが見える", note: "同方向の割合が閾値超", seed: 305 }, [-1.55, 2.15, 1.35], -0.35).scale.setScalar(0.55);
    S.camera.fov = 36;
    S.camera.position.set(-2.7, 3.1, 5.2);
    S.target.set(0, 1.05, 0);
    return {
      update(t, on) {
        subject.update(t, on);
      },
      hud(t, on) {
        const ph = ((t / LOOP) % 1 + 1) % 1;
        return {
          tag: on ? "割合を超えて流れが見える" : "ばらばらで流れが読めない",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 56 · freq 7 · cycles 3`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
