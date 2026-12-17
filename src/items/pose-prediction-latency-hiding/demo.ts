/* 姿勢予測による遅延隠し(外挿で先回りする)。比較の off は「遅れて表示される姿勢」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createPosePredictionLatencyHiding } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 6;
const demo: Demo = {
  id: "pose-prediction-latency-hiding",
  still: 2.10,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    const subject = createPosePredictionLatencyHiding();
    subject.group.scale.setScalar(1.12);
    S.scene.add(subject.group);
    const mark = S.props.mark(2.45, "teal");
    S.scene.add(mark);
    S.camera.fov = 36;
    S.camera.position.set(-4.0, 3.43, 6.35);
    S.target.set(-0.9, 1.2, 0);
    addDiagram(S.scene, { title: "姿勢予測で遅延隠し", kind: "path", off: "遅れて表示される姿勢", on: "先回りして遅れを消す", note: "pose(t+dt)=pose+vel*dt", seed: 354 }, [-2.35, 2.05, -1.1], 0.38);
    return {
      update(t, on) {
        subject.update(t, on);
      },
      hud(t, on) {
        const ph = ((t / LOOP) % 1 + 1) % 1;
        return {
          tag: on ? "先回りして遅れを消す" : "遅れて表示される姿勢",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 27 · freq 13 · cycles 1`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
