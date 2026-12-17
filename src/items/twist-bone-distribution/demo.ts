/* ねじれボーンへの回転分散。比較の off は「一箇所で潰れるねじれ」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { createTwistBoneDistribution } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 6;
const demo: Demo = {
  id: "twist-bone-distribution",
  still: 2.10,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    const subject = createTwistBoneDistribution();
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
          tag: on ? "分散して滑らかなねじれ" : "一箇所で潰れるねじれ",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 45 · freq 16 · cycles 4`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
