/* トルクとてこの腕の長さ。比較の off は「力の大きさだけで負担が決まる」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { createTorqueLeverArm } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 10;
const demo: Demo = {
  id: "torque-lever-arm",
  still: 3.50,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    const subject = createTorqueLeverArm();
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
          tag: on ? "距離が長いほど負担が増える" : "力の大きさだけで負担が決まる",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 40 · freq 12 · cycles 1`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
