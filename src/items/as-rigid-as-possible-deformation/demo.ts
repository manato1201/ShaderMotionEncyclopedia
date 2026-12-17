/* ARAP変形(剛体に近づける)。比較の off は「伸びてしまう変形」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createAsRigidAsPossibleDeformation } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 5;
const demo: Demo = {
  id: "as-rigid-as-possible-deformation",
  still: 1.75,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    const subject = createAsRigidAsPossibleDeformation();
    S.scene.add(subject.group);
    const mark = S.props.mark(2.45, "teal");
    S.scene.add(mark);
    addDiagram(S.scene, { title: "ARAP変形(剛体に近づける)", kind: "geometry", off: "伸びてしまう変形", on: "局所の形を保つ", note: "局所回転Riで剛体化", seed: 39 }, [-1.6, 2.2, 0.2], -0.45).scale.setScalar(0.78);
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
          tag: on ? "局所の形を保つ変形" : "伸びてしまう変形",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 93 · freq 14 · cycles 4`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
