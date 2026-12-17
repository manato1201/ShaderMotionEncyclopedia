/* 総時間の個数不変設計。比較の off は「個数で全体が長くなる」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createTotalDurationCountInvariance } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 8;
const demo: Demo = {
  id: "total-duration-count-invariance",
  still: 2.80,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    const subject = createTotalDurationCountInvariance();
    subject.group.scale.setScalar(0.95);
    subject.group.position.set(0.55, -0.3, -0.2);
    S.scene.add(subject.group);
    const mark = S.props.mark(2.45, "teal");
    S.scene.add(mark);
    S.camera.fov = 36;
    S.camera.position.set(-2.3, 2.7, 4.7);
    S.target.set(0, 1.05, 0);
    addDiagram(S.scene, { title: "総時間の個数不変設計", kind: "timeline", off: "個数で全体が長くなる", on: "総時間は一定", note: "間隔 = 総時間/個数", seed: 75 }, [-1.82, 2.38, 2.35], -0.19).scale.setScalar(0.29);
    return {
      update(t, on) {
        subject.update(t, on);
      },
      hud(t, on) {
        const ph = ((t / LOOP) % 1 + 1) % 1;
        return {
          tag: on ? "個数が変わっても総時間一定" : "個数で全体が長くなる",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 60 · freq 8 · cycles 3`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
