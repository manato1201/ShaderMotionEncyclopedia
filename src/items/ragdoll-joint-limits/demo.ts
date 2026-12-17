/* ラグドールの関節制限。比較の off は「関節が逆向きに折れる」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createRagdollJointLimits } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 10;
const demo: Demo = {
  id: "ragdoll-joint-limits",
  still: 3.50,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    addDiagram(S.scene, { title: "ラグドール関節制限", kind: "geometry", off: "逆向きに折れる", on: "可動域端で止まる", note: "関節角 min≤θ≤max で制限", seed: 382 }, [-1.55, 2.26, 0.3], 0.3).scale.setScalar(0.58);
    const subject = createRagdollJointLimits();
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
          tag: on ? "可動域の端で止まる" : "関節が逆向きに折れる",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 90 · freq 12 · cycles 4`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
