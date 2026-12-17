/* 3次ベジェ曲線(両端ハンドルの独立)。比較の off は「両端が連動する曲線」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createCubicBezierHandles } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 8;
const demo: Demo = {
  id: "cubic-bezier-handles",
  still: 2.80,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    addDiagram(S.scene, { title: "3次ベジェ曲線", kind: "path", off: "両端連動", on: "ハンドル独立", note: "P0,P1,P2,P3 両端接線別々", seed: 109 }, [-1.55, 2.26, 0.3], 0.3).scale.setScalar(0.58);
    const subject = createCubicBezierHandles();
    subject.group.scale.setScalar(1.12);
    S.scene.add(subject.group);
    const mark = S.props.mark(2.45, "teal");
    S.scene.add(mark);
    S.camera.fov = 36;
    S.camera.position.set(-2.3, 2.7, 4.7);
    S.target.set(0, 1.05, 0);
    return {
      update(t, on) {
        subject.update(t, on);
      },
      hud(t, on) {
        const ph = ((t / LOOP) % 1 + 1) % 1;
        return {
          tag: on ? "両端を別々に引ける曲線" : "両端が連動する曲線",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 72 · freq 14 · cycles 1`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
