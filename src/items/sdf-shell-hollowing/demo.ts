/* 殻化(中空化)。比較の off は「中身の詰まった塊」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createSdfShellHollowing } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 10;
const demo: Demo = {
  id: "sdf-shell-hollowing",
  still: 3.50,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    addDiagram(S.scene, { title: "殻化・中空化", kind: "layers", off: "中身詰まった塊", on: "厚みある殻", note: "d=|SDF|-t/2 殻厚t", seed: 424 }, [-1.86, 2.43, 2.39], -0.19).scale.setScalar(0.3);
    const subject = createSdfShellHollowing();
    subject.group.scale.setScalar(0.88);
    subject.group.position.set(0.9, -0.5, -0.3);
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
          tag: on ? "厚みのある殻になる" : "中身の詰まった塊",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 49 · freq 4 · cycles 4`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
