/* 退場は入場より速く弱く。比較の off は「退場と入場が同じ強さ」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createExitFasterThanEnter } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 6;
const demo: Demo = {
  id: "exit-faster-than-enter",
  still: 2.10,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    const subject = createExitFasterThanEnter();
    S.scene.add(subject.group);
    const mark = S.props.mark(2.45, "teal");
    S.scene.add(mark);
    S.camera.fov = 36;
    S.camera.position.set(-4.55, 3.97, 7.02);
    S.target.set(-0.9, 1.2, 0);
    addDiagram(S.scene, { title: "退場は入場より速く", kind: "timeline", off: "退場と入場が同じ強さ", on: "退場は短く、入場は丁寧", note: "t_exit < t_enter, weaker", seed: 151 }, [-2.35, 2.0, -1.1], 0.38);
    return {
      update(t, on) {
        subject.update(t, on);
      },
      hud(t, on) {
        const ph = ((t / LOOP) % 1 + 1) % 1;
        return {
          tag: on ? "退場は短く、入場は丁寧" : "退場と入場が同じ強さ",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 61 · freq 10 · cycles 4`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
