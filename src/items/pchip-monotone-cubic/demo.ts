/* PCHIP(単調性を守る3次補間)。比較の off は「行き過ぎて逆行する曲線」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createPchipMonotoneCubic } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 4;
const demo: Demo = {
  id: "pchip-monotone-cubic",
  still: 1.40,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    const subject = createPchipMonotoneCubic();
    S.scene.add(subject.group);
    const mark = S.props.mark(2.45, "teal");
    S.scene.add(mark);
    S.camera.fov = 36;
    S.camera.position.set(-4.55, 3.97, 7.02);
    S.target.set(-0.9, 1.2, 0);
    addDiagram(S.scene, { title: "PCHIP単調3次補間", kind: "curve", off: "行き過ぎて逆行する曲線", on: "単調さを保つ曲線", note: "slope limit: no overshoot", seed: 326 }, [-2.35, 2.0, -1.1], 0.38);
    return {
      update(t, on) {
        subject.update(t, on);
      },
      hud(t, on) {
        const ph = ((t / LOOP) % 1 + 1) % 1;
        return {
          tag: on ? "単調さを保つ曲線" : "行き過ぎて逆行する曲線",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 51 · freq 5 · cycles 2`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
