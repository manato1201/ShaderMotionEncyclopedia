/* 2次ベジェ曲線(制御点へ引かれる)。比較の off は「制御点を通る折れ線」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createQuadraticBezierCurve } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 6;
const demo: Demo = {
  id: "quadratic-bezier-curve",
  still: 2.10,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    addDiagram(S.scene, { title: "2次ベジェ曲線", kind: "path", off: "制御点通る折れ線", on: "制御点へ寄る放物線", note: "(1-t)²P0+2t(1-t)P1+t²P2", seed: 375 }, [-1.55, 2.26, 0.3], 0.3).scale.setScalar(0.58);
    const subject = createQuadraticBezierCurve();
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
          tag: on ? "制御点へ寄る放物線" : "制御点を通る折れ線",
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
