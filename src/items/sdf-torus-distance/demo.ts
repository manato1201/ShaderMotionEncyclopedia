/* トーラスの距離関数。比較の off は「三次元で直接測る」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createSdfTorusDistance } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 8;
const demo: Demo = {
  id: "sdf-torus-distance",
  still: 2.80,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    const subject = createSdfTorusDistance();
    S.scene.add(subject.group);
    const mark = S.props.mark(2.45, "teal");
    S.scene.add(mark);
    S.camera.fov = 36;
    S.camera.position.set(-2.7, 3.1, 5.2);
    S.target.set(0, 1.05, 0);
    addDiagram(S.scene, { title: "トーラスの距離関数", kind: "cycle", off: "三次元で直接測る", on: "断面の円へ帰着", note: "断面円 |(ρ-R,y)|-r", seed: 64 }, [-2.05, 2.68, 2.3], -0.22).scale.setScalar(0.37);
    return {
      update(t, on) {
        subject.update(t, on);
      },
      hud(t, on) {
        const ph = ((t / LOOP) % 1 + 1) % 1;
        return {
          tag: on ? "断面の円へ帰着させる" : "三次元で直接測る",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 33 · freq 12 · cycles 4`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
