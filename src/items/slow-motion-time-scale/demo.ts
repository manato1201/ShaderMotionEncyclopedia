/* スローモーション(時間倍率を下げる)。比較の off は「実時間で一瞬に過ぎる」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createSlowMotionTimeScale } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 5;
const demo: Demo = {
  id: "slow-motion-time-scale",
  still: 1.75,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    const subject = createSlowMotionTimeScale();
    subject.group.scale.setScalar(1.12);
    S.scene.add(subject.group);
    const mark = S.props.mark(2.45, "teal");
    S.scene.add(mark);
    S.camera.fov = 36;
    S.camera.position.set(-1.9, 2.85, 6.1);
    S.target.set(-0.35, 1.2, 0);
    addDiagram(S.scene, { title: "スローモーション倍率", kind: "timeline", off: "一瞬で過ぎる", on: "引き伸ばし観察", note: "timeScale<1 stretch", seed: 445 }, [-2.05, 2.0, -1.0], 0.3).scale.setScalar(0.85);
    return {
      update(t, on) {
        subject.update(t, on);
      },
      hud(t, on) {
        const ph = ((t / LOOP) % 1 + 1) % 1;
        return {
          tag: on ? "引き伸ばされて見える" : "実時間で一瞬に過ぎる",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 23 · freq 6 · cycles 2`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
