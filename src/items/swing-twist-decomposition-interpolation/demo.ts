/* スイング・ツイスト分解補間(傾きとねじれを分ける)。比較の off は「成分が混ざって調整できない」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createSwingTwistDecompositionInterpolation } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 8;
const demo: Demo = {
  id: "swing-twist-decomposition-interpolation",
  still: 2.80,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    const subject = createSwingTwistDecompositionInterpolation();
    S.scene.add(subject.group);
    const mark = S.props.mark(2.45, "teal");
    S.scene.add(mark);
    S.camera.fov = 36;
    S.camera.position.set(-2.7, 3.1, 5.2);
    S.target.set(0, 1.05, 0);
    addDiagram(S.scene, {title: "スイング・ツイスト分解", kind: "arrows", off: "成分が混ざる", on: "傾きとねじれ分離", note: "q=q_swing·q_twist", seed: 487}, [-3.4, 2.2, -0.9], 0.42);
    const camOff = S.camera.position.clone().sub(S.target);
    S.target.x -= 1.5;
    S.camera.position.copy(S.target).add(camOff.multiplyScalar(1.3));
    return {
      update(t, on) {
        subject.update(t, on);
      },
      hud(t, on) {
        const ph = ((t / LOOP) % 1 + 1) % 1;
        return {
          tag: on ? "傾きとねじれを別々に調整" : "成分が混ざって調整できない",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 69 · freq 5 · cycles 3`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
