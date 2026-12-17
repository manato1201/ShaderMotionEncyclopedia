/* 曲率と速度の2/3乗法則。比較の off は「曲線を等速で進む」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createTwoThirdsPowerLaw } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 4;
const demo: Demo = {
  id: "two-thirds-power-law",
  still: 1.40,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    addDiagram(S.scene, { title: "曲率と速度2/3乗則", kind: "path", off: "等速で進む", on: "急な曲がりで減速", note: "v ∝ κ^(-1/3) 角速度∝κ^(2/3)", seed: 508 }, [-1.55, 2.26, 0.3], 0.3).scale.setScalar(0.58);
    const subject = createTwoThirdsPowerLaw();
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
          tag: on ? "急な曲がりで減速する" : "曲線を等速で進む",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 12 · freq 4 · cycles 1`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
