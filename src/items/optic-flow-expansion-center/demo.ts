/* 光学流の膨張中心と進行方向。比較の off は「中心のない一様な流れ」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createOpticFlowExpansionCenter } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 5;
const demo: Demo = {
  id: "optic-flow-expansion-center",
  still: 1.75,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    const subject = createOpticFlowExpansionCenter();
    S.scene.add(subject.group);
    const mark = S.props.mark(2.45, "teal");
    S.scene.add(mark);
    addDiagram(S.scene, { title: "光学流の膨張中心と進行方向", kind: "arrows", off: "中心ない一様な流れ", on: "中心が方向を示す", note: "膨張中心FOE=進行方向", seed: 326 }, [-1.6, 2.2, 0.2], -0.45).scale.setScalar(0.78);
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
          tag: on ? "中心が方向を示す流れ" : "中心のない一様な流れ",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 42 · freq 8 · cycles 4`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
