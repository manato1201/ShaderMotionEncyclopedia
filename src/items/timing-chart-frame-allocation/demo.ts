/* タイミングチャート(コマ数配分の設計)。比較の off は「均等なコマ数配分」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createTimingChartFrameAllocation } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 4;
const demo: Demo = {
  id: "timing-chart-frame-allocation",
  still: 1.40,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    const subject = createTimingChartFrameAllocation();
    S.scene.add(subject.group);
    const mark = S.props.mark(2.45, "teal");
    S.scene.add(mark);
    addDiagram(S.scene, { title: "タイミングチャート(コマ数配分の設計)", kind: "timeline", off: "均等なコマ数配分", on: "詰まりと開きの配分", note: "コマ間隔で緩急を設計", seed: 501 }, [-1.6, 2.2, 0.2], -0.45).scale.setScalar(0.78);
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
          tag: on ? "詰まりと開きのある配分" : "均等なコマ数配分",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 45 · freq 13 · cycles 2`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
