/* ド・カステリョの分割(割合混合を繰り返す評価)。比較の off は「式を直接評価する」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createDeCasteljauSubdivision } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 8;
const demo: Demo = {
  id: "de-casteljau-subdivision",
  still: 2.80,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    addDiagram(S.scene, { title: "ド・カステリョ分割", kind: "path", off: "式を直接評価", on: "混合繰返しで接近", note: "lerpを段々繰返し tで分割", seed: 116 }, [-1.55, 2.26, 0.3], 0.3).scale.setScalar(0.58);
    const subject = createDeCasteljauSubdivision();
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
          tag: on ? "割合混合の繰り返しで寄っていく" : "式を直接評価する",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 31 · freq 7 · cycles 4`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
