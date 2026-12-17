/* 外挿の扱い(クランプと線形延長)。比較の off は「範囲外の扱いが不定」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createExtrapolationClampVsLinear } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 6;
const demo: Demo = {
  id: "extrapolation-clamp-vs-linear",
  still: 2.10,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    const subject = createExtrapolationClampVsLinear();
    S.scene.add(subject.group);
    const mark = S.props.mark(2.45, "teal");
    S.scene.add(mark);
    S.camera.fov = 36;
    S.camera.position.set(-2.0, 3.05, 6.7);
    S.target.set(-0.35, 1.2, 0);
    addDiagram(S.scene, { title: "外挿:止める/伸ばす", kind: "curve", off: "範囲外が不定", on: "clampか延長か", note: "t>1: clamp vs linear", seed: 158 }, [-2.15, 2.05, -1.0], 0.3).scale.setScalar(0.9);
    return {
      update(t, on) {
        subject.update(t, on);
      },
      hud(t, on) {
        const ph = ((t / LOOP) % 1 + 1) % 1;
        return {
          tag: on ? "止めるか伸ばすかを選ぶ" : "範囲外の扱いが不定",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 24 · freq 4 · cycles 3`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
