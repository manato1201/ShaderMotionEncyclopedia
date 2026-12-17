/* ループ用ノイズの円環標本。比較の off は「不規則で頭尾が合わない」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createLoopNoiseCircularSampling } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 6;
const demo: Demo = {
  id: "loop-noise-circular-sampling",
  still: 2.10,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    const subject = createLoopNoiseCircularSampling();
    subject.group.scale.setScalar(1.12);
    S.scene.add(subject.group);
    const mark = S.props.mark(2.45, "teal");
    S.scene.add(mark);
    S.camera.fov = 36;
    S.camera.position.set(-4.0, 3.43, 6.35);
    S.target.set(-0.9, 1.2, 0);
    addDiagram(S.scene, { title: "ループ用ノイズ円環標本", kind: "cycle", off: "不規則で頭尾が合わない", on: "不規則でも頭尾が合う", note: "noise(cos t, sin t) loops", seed: 277 }, [-2.65, 2.30, -1.1], 0.38).scale.setScalar(0.9);
    return {
      update(t, on) {
        subject.update(t, on);
      },
      hud(t, on) {
        const ph = ((t / LOOP) % 1 + 1) % 1;
        return {
          tag: on ? "不規則でも頭尾が合う" : "不規則で頭尾が合わない",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 65 · freq 11 · cycles 4`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
