/* MacCormack誤差補正移流。比較の off は「補正なしで縁がぼける」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createMaccormackErrorCorrectedAdvection } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 8;
const demo: Demo = {
  id: "maccormack-error-corrected-advection",
  still: 2.80,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    addDiagram(S.scene, { title: "MacCormack移流", kind: "path", off: "補正なし縁ぼけ", on: "誤差補正で縁残る", note: "往復移流の誤差を差し戻す", seed: 284 }, [-1.55, 2.26, 0.3], 0.3).scale.setScalar(0.58);
    const subject = createMaccormackErrorCorrectedAdvection();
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
          tag: on ? "誤差補正で縁が残る" : "補正なしで縁がぼける",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 72 · freq 13 · cycles 1`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
