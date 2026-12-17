/* スプラインIK(曲線に沿う鎖)。比較の off は「関節を一つずつ回す」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createSplineIkCurveChain } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 5;
const demo: Demo = {
  id: "spline-ik-curve-chain",
  still: 1.75,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    addDiagram(S.scene, { title: "スプラインIK", kind: "path", off: "関節を1つずつ回す", on: "曲線形で全体操る", note: "制御点の曲線に鎖が追従", seed: 466 }, [-1.55, 2.26, 0.3], 0.3).scale.setScalar(0.58);
    const subject = createSplineIkCurveChain();
    S.scene.add(subject.group);
    const mark = S.props.mark(2.45, "teal");
    S.scene.add(mark);
    S.camera.fov = 36;
    S.camera.position.set(-2.7, 3.1, 5.2);
    S.target.set(0, 1.05, 0);
    return {
      update(t, on) {
        subject.update(t, on);
      },
      hud(t, on) {
        const ph = ((t / LOOP) % 1 + 1) % 1;
        return {
          tag: on ? "曲線の形で全体を操る" : "関節を一つずつ回す",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 17 · freq 14 · cycles 4`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
