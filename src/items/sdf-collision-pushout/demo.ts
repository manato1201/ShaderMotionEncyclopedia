/* 距離場による衝突の押し戻し。比較の off は「形ごとに衝突判定を書く」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createSdfCollisionPushout } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 6;
const demo: Demo = {
  id: "sdf-collision-pushout",
  still: 2.10,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    const subject = createSdfCollisionPushout();
    subject.group.scale.setScalar(0.95);
    subject.group.position.set(0.55, -0.3, -0.2);
    S.scene.add(subject.group);
    const mark = S.props.mark(2.45, "teal");
    S.scene.add(mark);
    S.camera.fov = 36;
    S.camera.position.set(-2.3, 2.7, 4.7);
    S.target.set(0, 1.05, 0);
    addDiagram(S.scene, { title: "距離場による押し戻し", kind: "arrows", off: "形ごとに判定を書く", on: "距離と勾配で押し戻す", note: "押し戻し = -d·∇d", seed: 63 }, [-1.86, 2.43, 2.39], -0.19).scale.setScalar(0.3);
    return {
      update(t, on) {
        subject.update(t, on);
      },
      hud(t, on) {
        const ph = ((t / LOOP) % 1 + 1) % 1;
        return {
          tag: on ? "距離と勾配で押し戻す" : "形ごとに衝突判定を書く",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 105 · freq 14 · cycles 4`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
