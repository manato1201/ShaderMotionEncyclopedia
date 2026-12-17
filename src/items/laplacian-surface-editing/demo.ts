/* ラプラシアン表面編集。比較の off は「編集前の表面」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createLaplacianSurfaceEditing } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 4;
const demo: Demo = {
  id: "laplacian-surface-editing",
  still: 1.40,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    const subject = createLaplacianSurfaceEditing();
    S.scene.add(subject.group);
    const mark = S.props.mark(2.45, "teal");
    S.scene.add(mark);
    S.camera.fov = 36;
    S.camera.position.set(-4.55, 3.97, 7.02);
    S.target.set(-0.9, 1.2, 0);
    addDiagram(S.scene, { title: "ラプラシアン表面編集", kind: "geometry", off: "編集前の表面", on: "細部を保って曲がった表面", note: "delta = p - mean(nbrs)", seed: 256 }, [-2.35, 2.0, -1.1], 0.38);
    return {
      update(t, on) {
        subject.update(t, on);
      },
      hud(t, on) {
        const ph = ((t / LOOP) % 1 + 1) % 1;
        return {
          tag: on ? "細部を保って曲がった表面" : "編集前の表面",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 86 · freq 13 · cycles 3`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
