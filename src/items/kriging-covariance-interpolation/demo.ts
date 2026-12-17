/* クリギング(共分散による推定と不確実さ)。比較の off は「距離だけで重みを決める」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createKrigingCovarianceInterpolation } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 8;
const demo: Demo = {
  id: "kriging-covariance-interpolation",
  still: 2.80,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    const subject = createKrigingCovarianceInterpolation();
    subject.group.scale.setScalar(1.12);
    S.scene.add(subject.group);
    const mark = S.props.mark(2.45, "teal");
    S.scene.add(mark);
    S.camera.fov = 36;
    S.camera.position.set(-1.9, 2.85, 6.1);
    S.target.set(-0.35, 1.2, 0);
    addDiagram(S.scene, { title: "クリギング推定+不確かさ", kind: "curve", off: "距離だけで重み", on: "配置も考え重み解く", note: "K·w=λ, Σw=1", seed: 249 }, [-1.95, 2.38, 0.25], 0.3).scale.setScalar(0.78);
    return {
      update(t, on) {
        subject.update(t, on);
      },
      hud(t, on) {
        const ph = ((t / LOOP) % 1 + 1) % 1;
        return {
          tag: on ? "並び方まで考えて重みを解く" : "距離だけで重みを決める",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 66 · freq 9 · cycles 1`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
