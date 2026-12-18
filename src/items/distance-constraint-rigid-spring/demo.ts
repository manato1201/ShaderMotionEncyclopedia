/* 伸びない鎖・ロープ。柱の間の鎖と重りが揺れ、輪の間隔が保たれるかどうかを見る。
   比較の off は「間隔が伸び縮みする」、on は「間隔が一定に保たれる」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { LOOP, createDistanceConstraint } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "distance-constraint-rigid-spring",
  still: 0.7,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.35, 0), shadowExtent: 5 });
    const subject = createDistanceConstraint();
    S.scene.add(subject.group);

    S.camera.fov = 36;
    S.camera.position.set(0.5, 2.0, 5.6);
    S.target.set(0, 1.35, 0);

    return {
      update(t, on) {
        subject.update(t, on);
      },
      hud(t, on) {
        const { minGap, maxGap } = subject.state;
        return {
          tag: on ? "輪の間隔が一定に保たれる" : "間隔が伸び縮みする",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · 輪 21 個`,
            `間隔 ${fmt.num(minGap)}〜${fmt.num(maxGap)}m(ばらつき ${fmt.num(maxGap - minGap)}m)`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
