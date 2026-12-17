/* リバースフットの転がり支点。比較の off は「足首だけで回して滑る」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createReverseFootRollPivot } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 4;
const demo: Demo = {
  id: "reverse-foot-roll-pivot",
  still: 1.40,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    const subject = createReverseFootRollPivot();
    S.scene.add(subject.group);
    const mark = S.props.mark(2.45, "teal");
    S.scene.add(mark);
    S.camera.fov = 36;
    S.camera.position.set(-4.55, 3.97, 7.02);
    S.target.set(-0.9, 1.2, 0);
    addDiagram(S.scene, { title: "リバースフット支点", kind: "path", off: "足首だけで回して滑る", on: "支点を切り替えて転がる", note: "pivot: heel->ball->toe", seed: 396 }, [-2.35, 2.0, -1.1], 0.38);
    return {
      update(t, on) {
        subject.update(t, on);
      },
      hud(t, on) {
        const ph = ((t / LOOP) % 1 + 1) % 1;
        return {
          tag: on ? "支点を切り替えて転がる" : "足首だけで回して滑る",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 43 · freq 4 · cycles 2`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
