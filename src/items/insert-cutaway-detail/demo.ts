/* 挿入画で細部と時間をつなぐ。比較の off は「細部が見えず情報が伝わらない」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createInsertCutawayDetail } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 6;
const demo: Demo = {
  id: "insert-cutaway-detail",
  still: 2.10,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    addDiagram(S.scene, { title: "挿入画", kind: "timeline", off: "細部見えず", on: "細部が情報補う", note: "寄り画=情報提示+時間圧縮", seed: 235 }, [-1.55, 2.26, 0.3], 0.3).scale.setScalar(0.58);
    const subject = createInsertCutawayDetail();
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
          tag: on ? "細部の画が情報を補う" : "細部が見えず情報が伝わらない",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 24 · freq 14 · cycles 1`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
