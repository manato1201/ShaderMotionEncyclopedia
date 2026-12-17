/* パーケット変形(タイルの漸進的変化)。比較の off は「一様な敷き詰め」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createParquetDeformation } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 5;
const demo: Demo = {
  id: "parquet-deformation",
  still: 1.75,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    const subject = createParquetDeformation();
    S.scene.add(subject.group);
    const mark = S.props.mark(2.45, "teal");
    S.scene.add(mark);
    S.camera.fov = 36;
    S.camera.position.set(-2.7, 3.1, 5.2);
    S.target.set(0, 1.05, 0);
    addDiagram(S.scene, { title: "パーケット変形", kind: "grid", off: "一様な敷き詰め", on: "場所ごとに姿を変える", note: "位置で模様が漸進変化", seed: 50 }, [-2.04, 2.66, 2.28], -0.22).scale.setScalar(0.4);
    return {
      update(t, on) {
        subject.update(t, on);
      },
      hud(t, on) {
        const ph = ((t / LOOP) % 1 + 1) % 1;
        return {
          tag: on ? "場所ごとに姿を変える敷き詰め" : "一様な敷き詰め",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 81 · freq 4 · cycles 4`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
