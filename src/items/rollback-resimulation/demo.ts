/* ロールバック再模擬(巻き戻して差し替える)。比較の off は「入力を待って遅れる」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createRollbackResimulation } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 8;
const demo: Demo = {
  id: "rollback-resimulation",
  still: 2.80,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    addDiagram(S.scene, { title: "ロールバック再模擬", kind: "timeline", off: "入力待ちで遅れる", on: "巻戻して進み直す", note: "予測→巻戻し→入力差替→再実行", seed: 403 }, [-1.55, 2.26, 0.3], 0.3).scale.setScalar(0.58);
    const subject = createRollbackResimulation();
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
          tag: on ? "巻き戻して進み直す" : "入力を待って遅れる",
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
