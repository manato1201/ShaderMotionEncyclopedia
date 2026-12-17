/* 歩行の二重支持と単脚支持。比較の off は「常に両足が接地している」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createGaitPhaseDoubleSupport } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 6;
const demo: Demo = {
  id: "gait-phase-double-support",
  still: 2.10,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    const subject = createGaitPhaseDoubleSupport();
    subject.group.scale.setScalar(1.12);
    S.scene.add(subject.group);
    const mark = S.props.mark(2.45, "teal");
    S.scene.add(mark);
    S.camera.fov = 36;
    S.camera.position.set(-4.0, 3.43, 6.35);
    S.target.set(-0.9, 1.2, 0);
    addDiagram(S.scene, { title: "歩行の二重支持", kind: "cycle", off: "常に両足が接地している", on: "接地の組み合わせが交代する", note: "2 feet -> 1 foot -> 2 feet", seed: 186 }, [-2.35, 2.05, -1.1], 0.38);
    return {
      update(t, on) {
        subject.update(t, on);
      },
      hud(t, on) {
        const ph = ((t / LOOP) % 1 + 1) % 1;
        return {
          tag: on ? "接地の組み合わせが交代する" : "常に両足が接地している",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 24 · freq 7 · cycles 3`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
