/* ヒットストップ(一瞬の時間停止)。比較の off は「衝撃が一瞬に過ぎる」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createHitStopFreezeImpact } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 6;
const demo: Demo = {
  id: "hit-stop-freeze-impact",
  still: 2.10,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    const subject = createHitStopFreezeImpact();
    subject.group.scale.setScalar(1.12);
    S.scene.add(subject.group);
    const mark = S.props.mark(2.45, "teal");
    S.scene.add(mark);
    addDiagram(S.scene, { title: "ヒットストップ(一瞬の時間停止)", kind: "timeline", off: "衝撃が一瞬に過ぎる", on: "衝撃で一瞬止まる", note: "2-6f時間スケール0", seed: 221 }, [-1.4, 2.1, 0.2], -0.45).scale.setScalar(0.7);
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
          tag: on ? "衝撃で一瞬止まる" : "衝撃が一瞬に過ぎる",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 62 · freq 15 · cycles 2`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
