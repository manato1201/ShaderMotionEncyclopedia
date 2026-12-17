/* ReSTIR GI(経路の再利用)。比較の off は「毎回独立に経路を引く」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createRestirGiReservoirs } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 4;
const demo: Demo = {
  id: "restir-gi-reservoirs",
  still: 1.40,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    addDiagram(S.scene, { title: "ReSTIR GI", kind: "distribution", off: "毎回独立に経路", on: "候補再利用し均す", note: "reservoir再利用 重みWで補正", seed: 396 }, [-1.86, 2.43, 2.39], -0.19).scale.setScalar(0.3);
    const subject = createRestirGiReservoirs();
    subject.group.scale.setScalar(0.9);
    subject.group.position.set(0.8, -0.5, -0.3);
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
          tag: on ? "候補を再利用して均す" : "毎回独立に経路を引く",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 19 · freq 4 · cycles 3`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
