/* 有界双調和スキンウェイト。比較の off は「急に切り替わる影響」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { createBoundedBiharmonicSkinWeights } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 5;
const demo: Demo = {
  id: "bounded-biharmonic-skin-weights",
  still: 1.75,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    const subject = createBoundedBiharmonicSkinWeights();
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
          tag: on ? "滑らかに移る影響" : "急に切り替わる影響",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 58 · freq 9 · cycles 3`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
