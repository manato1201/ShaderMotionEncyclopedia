/* 求心パラメータ化(弦長の平方根で割り当てる)。比較の off は「間隔の偏りで暴れる曲線」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createCentripetalParameterization } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 8;
const demo: Demo = {
  id: "centripetal-parameterization",
  still: 2.80,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    const subject = createCentripetalParameterization();
    S.scene.add(subject.group);
    const mark = S.props.mark(2.45, "teal");
    S.scene.add(mark);
    S.camera.fov = 36;
    S.camera.position.set(-4.55, 3.97, 7.02);
    S.target.set(-0.9, 1.2, 0);
    addDiagram(S.scene, { title: "求心パラメータ化", kind: "path", off: "間隔の偏りで暴れる曲線", on: "偏っても暴れにくい曲線", note: "dt_i ~ sqrt(|dp_i|)", seed: 74 }, [-2.35, 2.0, -1.1], 0.38);
    return {
      update(t, on) {
        subject.update(t, on);
      },
      hud(t, on) {
        const ph = ((t / LOOP) % 1 + 1) % 1;
        return {
          tag: on ? "偏っても暴れにくい曲線" : "間隔の偏りで暴れる曲線",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 34 · freq 3 · cycles 2`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
