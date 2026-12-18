/* 全身IK。棚の玉へ手を伸ばすとき、全身が重心を保って動くかどうかを見る。
   比較の off は「腕だけが伸びて届かない」、on は「全身が寄って手が届く」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { LOOP, createFullBodyIk } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "full-body-ik-balance",
  still: 2.4,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0.45, 1.15, 0), shadowExtent: 5 });
    const subject = createFullBodyIk();
    S.scene.add(subject.group);
    const mark = S.props.mark(0.62, "violet");
    mark.position.set(0.05, 0.003, 0);
    S.scene.add(mark);

    S.camera.fov = 36;
    S.camera.position.set(0.7, 1.95, 5.3);
    S.target.set(0.45, 1.18, 0);

    return {
      update(t, on) {
        subject.update(t, on);
      },
      hud(t, on) {
        return {
          tag: on ? "全身が重心を保って届く" : "腕だけ伸びて届かない",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · 腰の寄り ${fmt.num(subject.state.hipShift)}m`,
            `手と玉の距離 ${fmt.num(subject.state.handGap)}m`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
