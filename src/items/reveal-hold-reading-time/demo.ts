/* 出現後の保持時間と読解の設計。比較の off は「出現直後に次へ移る流れ」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createRevealHoldReadingTime } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 6;
const demo: Demo = {
  id: "reveal-hold-reading-time",
  still: 2.10,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    const subject = createRevealHoldReadingTime();
    subject.group.scale.setScalar(1.12);
    S.scene.add(subject.group);
    const mark = S.props.mark(2.45, "teal");
    S.scene.add(mark);
    S.camera.fov = 36;
    S.camera.position.set(-2.3, 2.7, 4.7);
    S.target.set(0, 1.05, 0);
    addDiagram(S.scene, { title: "保持時間と読解設計", kind: "timeline", off: "直後に次へ移る", on: "読める時間を確保", note: "出現→保持→退場", seed: 116 }, [-2.6, 2.0, -1.2], 0.38).scale.setScalar(0.9);
    const camOff = S.camera.position.clone().sub(S.target);
    S.target.x -= 0.9;
    S.camera.position.copy(S.target).add(camOff.multiplyScalar(1.18));
    return {
      update(t, on) {
        subject.update(t, on);
      },
      hud(t, on) {
        const ph = ((t / LOOP) % 1 + 1) % 1;
        return {
          tag: on ? "読める時間が確保される流れ" : "出現直後に次へ移る流れ",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 12 · freq 14 · cycles 4`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
