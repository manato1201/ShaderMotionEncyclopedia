/* 画面誤差による適応テッセレーション。比較の off は「一様に粗い分割」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createAdaptiveScreenSpaceTessellation } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 8;
const demo: Demo = {
  id: "adaptive-screen-space-tessellation",
  still: 2.80,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    const subject = createAdaptiveScreenSpaceTessellation();
    S.scene.add(subject.group);
    const mark = S.props.mark(2.45, "teal");
    S.scene.add(mark);
    S.camera.fov = 36;
    S.camera.position.set(-2.0, 3.05, 6.7);
    S.target.set(-0.35, 1.2, 0);
    addDiagram(S.scene, { title: "画面誤差で分割を増やす", kind: "grid", off: "一様に粗い", on: "誤差部だけ細かい", note: "edge err>1px: subdivide", seed: 11 }, [-2.15, 2.05, -1.0], 0.3).scale.setScalar(0.9);
    return {
      update(t, on) {
        subject.update(t, on);
      },
      hud(t, on) {
        const ph = ((t / LOOP) % 1 + 1) % 1;
        return {
          tag: on ? "誤差の大きい所だけ細かい分割" : "一様に粗い分割",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 37 · freq 6 · cycles 4`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
