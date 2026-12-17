/* フレームペーシングの不均一。比較の off は「間隔がそろって滑らか」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createUnevenFramePacing } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 10;
const demo: Demo = {
  id: "uneven-frame-pacing",
  still: 3.50,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    const subject = createUnevenFramePacing();
    S.scene.add(subject.group);
    const mark = S.props.mark(2.45, "teal");
    S.scene.add(mark);
    S.camera.fov = 36;
    S.camera.position.set(-2.7, 3.1, 5.2);
    S.target.set(0, 1.05, 0);
    addDiagram(S.scene, { title: "フレームペーシング", kind: "timeline", off: "間隔がそろって滑らか", on: "間隔ばらつきカクつく", note: "間隔のばらつき=カクつき", seed: 76 }, [-1.5, 2.3, -0.1], -0.22).scale.setScalar(0.72);
    return {
      update(t, on) {
        subject.update(t, on);
      },
      hud(t, on) {
        const ph = ((t / LOOP) % 1 + 1) % 1;
        return {
          tag: on ? "間隔がばらついてカクつく" : "間隔がそろって滑らか",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 41 · freq 6 · cycles 3`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
