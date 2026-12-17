/* 塑性変形(降伏と永久変形)。比較の off は「力を抜くと戻る変形」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { createPlasticYieldPermanentDeformation } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 4;
const demo: Demo = {
  id: "plastic-yield-permanent-deformation",
  still: 1.40,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    const subject = createPlasticYieldPermanentDeformation();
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
          tag: on ? "曲がったまま残る変形" : "力を抜くと戻る変形",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 76 · freq 9 · cycles 1`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
