/* ポアソン表面復元。比較の off は「法線付きの点群」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createPoissonSurfaceReconstruction } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 6;
const demo: Demo = {
  id: "poisson-surface-reconstruction",
  still: 2.10,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    const subject = createPoissonSurfaceReconstruction();
    subject.group.scale.setScalar(1.12);
    S.scene.add(subject.group);
    const mark = S.props.mark(2.45, "teal");
    S.scene.add(mark);
    S.camera.fov = 36;
    S.camera.position.set(-2.3, 2.7, 4.7);
    S.target.set(0, 1.05, 0);
    addDiagram(S.scene, { title: "ポアソン表面復元", kind: "distribution", off: "法線付きの点群", on: "復元された閉曲面", note: "Δχ=∇·V の等値面", seed: 54 }, [-1.5, 2.2, 0.5], -0.19).scale.setScalar(0.55);
    return {
      update(t, on) {
        subject.update(t, on);
      },
      hud(t, on) {
        const ph = ((t / LOOP) % 1 + 1) % 1;
        return {
          tag: on ? "復元された閉曲面" : "法線付きの点群",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 45 · freq 16 · cycles 4`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
