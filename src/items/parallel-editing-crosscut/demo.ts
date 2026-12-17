/* 並行編集で同時進行を示す。比較の off は「出来事が順番に示される」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createParallelEditingCrosscut } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 10;
const demo: Demo = {
  id: "parallel-editing-crosscut",
  still: 3.50,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    addDiagram(S.scene, { title: "並行編集", kind: "timeline", off: "順番に提示", on: "2出来事が並行", note: "A/B交互カット=同時進行", seed: 326 }, [-1.55, 2.26, 0.3], 0.3).scale.setScalar(0.58);
    const subject = createParallelEditingCrosscut();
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
          tag: on ? "二つの出来事が並行して進む" : "出来事が順番に示される",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 40 · freq 5 · cycles 3`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
