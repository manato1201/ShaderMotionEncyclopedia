/* クォータニオンSLERP(球面上の最短弧)。比較の off は「直線で混ぜて速度が偏る」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createQuaternionSlerp } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 10;
const demo: Demo = {
  id: "quaternion-slerp",
  still: 3.50,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    const subject = createQuaternionSlerp();
    S.scene.add(subject.group);
    const mark = S.props.mark(2.45, "teal");
    S.scene.add(mark);
    S.camera.fov = 36;
    S.camera.position.set(-4.55, 3.97, 7.02);
    S.target.set(-0.9, 1.2, 0);
    addDiagram(S.scene, { title: "クォータニオンSLERP", kind: "path", off: "直線で混ぜて速度が偏る", on: "大円弧を等角速度で進む", note: "sin((1-t)Om)/sin(Om)", seed: 375 }, [-2.35, 2.0, -1.1], 0.38);
    return {
      update(t, on) {
        subject.update(t, on);
      },
      hud(t, on) {
        const ph = ((t / LOOP) % 1 + 1) % 1;
        return {
          tag: on ? "大円弧を等角速度で進む" : "直線で混ぜて速度が偏る",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 41 · freq 6 · cycles 3`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
