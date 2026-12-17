/* ヤコビ反復による圧力求解。比較の off は「反復不足で圧力が凸凹のまま」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createJacobiPoissonPressureIteration } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 5;
const demo: Demo = {
  id: "jacobi-poisson-pressure-iteration",
  still: 1.75,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    const subject = createJacobiPoissonPressureIteration();
    S.scene.add(subject.group);
    const mark = S.props.mark(2.45, "teal");
    S.scene.add(mark);
    S.camera.fov = 36;
    S.camera.position.set(-2.0, 3.05, 6.7);
    S.target.set(-0.35, 1.2, 0);
    addDiagram(S.scene, { title: "ヤコビ反復で圧力平滑", kind: "grid", off: "圧力が凸凹", on: "反復で滑らか", note: "p←(Σ p_nb − div)/4", seed: 242 }, [-2.15, 2.05, -1.0], 0.3).scale.setScalar(0.9);
    return {
      update(t, on) {
        subject.update(t, on);
      },
      hud(t, on) {
        const ph = ((t / LOOP) % 1 + 1) % 1;
        return {
          tag: on ? "反復で滑らかな圧力場になる" : "反復不足で圧力が凸凹のまま",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 93 · freq 8 · cycles 4`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
