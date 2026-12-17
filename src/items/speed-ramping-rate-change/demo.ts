/* スピードランプ(途中で倍率を切り替える)。比較の off は「倍率が一定のまま進む」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createSpeedRampingRateChange } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 6;
const demo: Demo = {
  id: "speed-ramping-rate-change",
  still: 2.10,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    const subject = createSpeedRampingRateChange();
    subject.group.scale.setScalar(1.12);
    S.scene.add(subject.group);
    const mark = S.props.mark(2.45, "teal");
    S.scene.add(mark);
    S.camera.fov = 36;
    S.camera.position.set(-2.3, 2.7, 4.7);
    S.target.set(0, 1.05, 0);
    addDiagram(S.scene, { title: "スピードランプ", kind: "timeline", off: "倍率が一定のまま", on: "途中で倍率が切替わる", note: "倍率を滑らかに切替", seed: 69 }, [-1.5, 2.2, 0.5], -0.19).scale.setScalar(0.55);
    return {
      update(t, on) {
        subject.update(t, on);
      },
      hud(t, on) {
        const ph = ((t / LOOP) % 1 + 1) % 1;
        return {
          tag: on ? "途中で倍率が切り替わる" : "倍率が一定のまま進む",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 30 · freq 9 · cycles 3`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
