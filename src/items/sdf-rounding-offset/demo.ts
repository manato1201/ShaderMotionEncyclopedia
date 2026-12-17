/* 距離の引き算で丸める。比較の off は「角の丸みを別に作る」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createSdfRoundingOffset } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 8;
const demo: Demo = {
  id: "sdf-rounding-offset",
  still: 2.80,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    const subject = createSdfRoundingOffset();
    subject.group.scale.setScalar(1.12);
    S.scene.add(subject.group);
    const mark = S.props.mark(2.45, "teal");
    S.scene.add(mark);
    addDiagram(S.scene, { title: "距離の引き算で丸める", kind: "split", off: "角の丸みを別に作る", on: "距離を引いて膨らむ", note: "d'=d-r 全体が膨張", seed: 424 }, [-1.4, 2.1, 0.2], -0.45).scale.setScalar(0.7);
    S.camera.fov = 36;
    S.camera.position.set(-2.3, 2.7, 4.7);
    S.target.set(0, 1.05, 0);
    return {
      update(t, on) {
        subject.update(t, on);
      },
      hud(t, on) {
        const ph = ((t / LOOP) % 1 + 1) % 1;
        return {
          tag: on ? "距離を引いて全体を膨らませる" : "角の丸みを別に作る",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 42 · freq 15 · cycles 3`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
