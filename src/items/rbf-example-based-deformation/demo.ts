/* RBFによる例示ベース変形。比較の off は「作例のない中間ポーズ」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { createRbfExampleBasedDeformation } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 10;
const demo: Demo = {
  id: "rbf-example-based-deformation",
  still: 3.50,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    const subject = createRbfExampleBasedDeformation();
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
          tag: on ? "作例から推定された形状" : "作例のない中間ポーズ",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 79 · freq 12 · cycles 2`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
