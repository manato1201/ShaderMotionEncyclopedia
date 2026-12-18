/* スプラインIK。生き物の尻尾が曲線に沿ってうねるかどうかを見る。
   比較の off は「関節ごとに折れる」、on は「曲線の形で全体が滑らかに曲がる」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { LOOP, createSplineIk } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "spline-ik-curve-chain",
  still: 1.6,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0.1, 0.95, 0), shadowExtent: 5 });
    const subject = createSplineIk();
    S.scene.add(subject.group);
    const mark = S.props.mark(0.72, "amber");
    mark.position.set(-0.55, 0.003, 0);
    S.scene.add(mark);

    S.camera.fov = 36;
    S.camera.position.set(0.4, 2.0, 5.6);
    S.target.set(0.1, 0.95, 0);

    return {
      update(t, on) {
        subject.update(t, on);
      },
      hud(t, on) {
        return {
          tag: on ? "曲線の形で全体が滑らかに曲がる" : "関節ごとに折れてぎこちない",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · 連結 16 節`,
            `尻尾の先の高さ ${fmt.num(subject.state.tipHeight)}m`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
