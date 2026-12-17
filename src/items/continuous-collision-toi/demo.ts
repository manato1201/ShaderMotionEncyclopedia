/* 連続衝突判定と衝突時刻。比較の off は「終点だけ見てすり抜ける」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createContinuousCollisionToi } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 5;
const demo: Demo = {
  id: "continuous-collision-toi",
  still: 1.75,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    const subject = createContinuousCollisionToi();
    S.scene.add(subject.group);
    const mark = S.props.mark(2.45, "teal");
    S.scene.add(mark);
    S.camera.fov = 36;
    S.camera.position.set(-2.7, 3.1, 5.2);
    S.target.set(0, 1.05, 0);
    addDiagram(S.scene, { title: "連続衝突判定と衝突時刻", kind: "path", off: "終点だけ見て貫通", on: "経路を調べ手前で停止", note: "衝突時刻 t∈[0,1]", seed: 17 }, [-1.5, 2.3, -0.1], -0.22).scale.setScalar(0.72);
    return {
      update(t, on) {
        subject.update(t, on);
      },
      hud(t, on) {
        const ph = ((t / LOOP) % 1 + 1) % 1;
        return {
          tag: on ? "経路を調べて手前で止まる" : "終点だけ見てすり抜ける",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 40 · freq 4 · cycles 2`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
