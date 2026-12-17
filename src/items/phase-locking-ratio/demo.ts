/* 位相固定の比。比較の off は「位相差が漂い続ける」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { createPhaseLockingRatio } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 8;
const demo: Demo = {
  id: "phase-locking-ratio",
  still: 2.80,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    const subject = createPhaseLockingRatio();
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
          tag: on ? "位相差が固定される" : "位相差が漂い続ける",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 60 · freq 8 · cycles 3`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
