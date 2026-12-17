/* デュアルクォータニオンスキニング。比較の off は「行列平均で潰れる断面」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { createDualQuaternionSkinning } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 10;
const demo: Demo = {
  id: "dual-quaternion-skinning",
  still: 3.50,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    const subject = createDualQuaternionSkinning();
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
          tag: on ? "太さを保つ断面" : "行列平均で潰れる断面",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 44 · freq 7 · cycles 1`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
