/* 分散に応じた適応標本配分。比較の off は「全領域へ均等に標本を配る」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createAdaptiveSamplingVariance } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 5;
const demo: Demo = {
  id: "adaptive-sampling-variance",
  still: 1.75,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    addDiagram(S.scene, { title: "適応標本配分", kind: "bars", off: "均等配分", on: "分散へ集中", note: "n_i ∝ σ_i² 総量固定", seed: 11 }, [-1.55, 2.26, 0.3], 0.3).scale.setScalar(0.58);
    const subject = createAdaptiveSamplingVariance();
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
          tag: on ? "分散の大きい所へ標本が集まる" : "全領域へ均等に標本を配る",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 64 · freq 5 · cycles 1`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
