/* パーケット変形のタイル床。模様が波のように姿を変えていくかどうかを見る。
   比較の off は「一様な市松」、on は「場所ごとに姿を変える敷き詰め」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { LOOP, createParquet } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "parquet-deformation",
  still: 1.7,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 0.1, 0), shadowExtent: 6 });
    const subject = createParquet();
    S.scene.add(subject.group);
    const figure = S.props.figure("bone");
    figure.scale.setScalar(0.8);
    figure.position.set(2.55, 0.05, 1.35);
    figure.rotation.y = -0.7;
    S.scene.add(figure);

    S.camera.fov = 38;
    S.camera.position.set(0, 4.6, 4.9);
    S.target.set(0, 0, -0.2);

    return {
      update(t, on) {
        subject.update(t, on);
      },
      hud(t, on) {
        return {
          tag: on ? "場所ごとに姿を変える敷き詰め" : "一様な市松の敷き詰め",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · タイル 15×9`,
            on ? `変形の波の位置 x=${fmt.num(subject.state.waveX)}m` : "変形なし",
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
