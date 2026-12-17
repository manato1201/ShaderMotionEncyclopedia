/* ウィルソン法の迷路生成(ループ消去)。比較の off は「壁だけの格子」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createWilsonLoopErasedMaze } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 6;
const demo: Demo = {
  id: "wilson-loop-erased-maze",
  still: 2.10,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    addDiagram(S.scene, { title: "ウィルソン法迷路", kind: "path", off: "壁だけの格子", on: "偏りなく育つ迷路", note: "ランダムウォークのloop消去", seed: 536 }, [-1.55, 2.26, 0.3], 0.3).scale.setScalar(0.58);
    const subject = createWilsonLoopErasedMaze();
    subject.group.scale.setScalar(1.12);
    S.scene.add(subject.group);
    const mark = S.props.mark(2.45, "teal");
    S.scene.add(mark);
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
          tag: on ? "偏りなく育つ迷路" : "壁だけの格子",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 33 · freq 14 · cycles 4`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
