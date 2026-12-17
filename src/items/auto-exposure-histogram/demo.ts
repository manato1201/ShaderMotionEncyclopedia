/* ヒストグラムによる自動露出。比較の off は「露出が固定で白飛びや黒潰れ」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { createAutoExposureHistogram } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 10;
const demo: Demo = {
  id: "auto-exposure-histogram",
  still: 3.50,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    const subject = createAutoExposureHistogram();
    S.scene.add(subject.group);
    const mark = S.props.mark(2.45, "teal");
    S.scene.add(mark);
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
          tag: on ? "分布に合わせて露出が追従する" : "露出が固定で白飛びや黒潰れ",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 38 · freq 8 · cycles 3`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
