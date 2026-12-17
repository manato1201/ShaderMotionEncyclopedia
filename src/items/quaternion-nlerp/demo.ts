/* クォータニオンNLERP(正規化する近似)。比較の off は「球面弧で等角速度」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { createQuaternionNlerp } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 4;
const demo: Demo = {
  id: "quaternion-nlerp",
  still: 1.40,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    const subject = createQuaternionNlerp();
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
          tag: on ? "直線混合で中ほどが速い" : "球面弧で等角速度",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 48 · freq 9 · cycles 4`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
