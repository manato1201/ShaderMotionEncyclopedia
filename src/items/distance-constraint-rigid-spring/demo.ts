/* 距離拘束(剛体とばね)。比較の off は「距離が自由に変わる」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createDistanceConstraintRigidSpring } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 4;
const demo: Demo = {
  id: "distance-constraint-rigid-spring",
  still: 1.40,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    const subject = createDistanceConstraintRigidSpring();
    S.scene.add(subject.group);
    const mark = S.props.mark(2.45, "teal");
    S.scene.add(mark);
    addDiagram(S.scene, { title: "距離拘束(剛体とばね)", kind: "geometry", off: "距離が自由に変わる", on: "距離を一定に保つ", note: "|p1-p2|=d0へ射影", seed: 137 }, [-1.6, 2.2, 0.2], -0.45).scale.setScalar(0.78);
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
          tag: on ? "距離が一定に保たれる" : "距離が自由に変わる",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 82 · freq 13 · cycles 3`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
