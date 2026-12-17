/* 関節の冗長性と運動のばらつき。比較の off は「姿勢が一通りに決まる」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createJointRedundancyVariability } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 6;
const demo: Demo = {
  id: "joint-redundancy-variability",
  still: 2.10,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    const subject = createJointRedundancyVariability();
    S.scene.add(subject.group);
    const mark = S.props.mark(2.45, "teal");
    S.scene.add(mark);
    S.camera.fov = 36;
    S.camera.position.set(-4.55, 3.97, 7.02);
    S.target.set(-0.9, 1.2, 0);
    addDiagram(S.scene, { title: "関節の冗長性", kind: "path", off: "姿勢が一通りに決まる", on: "先端が同じでも中間が変わる", note: "DOF > task dim: nullspace", seed: 242 }, [-2.65, 2.25, -1.1], 0.38).scale.setScalar(0.9);
    return {
      update(t, on) {
        subject.update(t, on);
      },
      hud(t, on) {
        const ph = ((t / LOOP) % 1 + 1) % 1;
        return {
          tag: on ? "先端が同じでも中間が変わる" : "姿勢が一通りに決まる",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 28 · freq 5 · cycles 4`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
