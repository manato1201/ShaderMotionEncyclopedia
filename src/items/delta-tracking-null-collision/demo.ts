/* デルタトラッキングとヌル衝突。比較の off は「不均一密度では距離が引けない」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createDeltaTrackingNullCollision } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 5;
const demo: Demo = {
  id: "delta-tracking-null-collision",
  still: 1.75,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    const subject = createDeltaTrackingNullCollision();
    subject.group.scale.setScalar(1.12);
    S.scene.add(subject.group);
    const mark = S.props.mark(2.45, "teal");
    S.scene.add(mark);
    addDiagram(S.scene, { title: "デルタトラッキングとヌル衝突", kind: "path", off: "密度不均一で引けない", on: "仮想衝突で均一化", note: "σmax均一化+ヌル棄却", seed: 123 }, [-1.4, 2.1, 0.2], -0.45).scale.setScalar(0.7);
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
          tag: on ? "仮想衝突で均一化して引ける" : "不均一密度では距離が引けない",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 20 · freq 11 · cycles 3`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
