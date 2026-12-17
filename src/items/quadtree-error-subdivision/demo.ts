/* 四分木の適応的分割。比較の off は「一様な細かさの格子」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createQuadtreeErrorSubdivision } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 4;
const demo: Demo = {
  id: "quadtree-error-subdivision",
  still: 1.40,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    const subject = createQuadtreeErrorSubdivision();
    S.scene.add(subject.group);
    const mark = S.props.mark(2.45, "teal");
    S.scene.add(mark);
    S.camera.fov = 36;
    S.camera.position.set(-2.7, 3.1, 5.2);
    S.target.set(0, 1.05, 0);
    addDiagram(S.scene, { title: "四分木の適応的分割", kind: "grid", off: "一様な細かさの格子", on: "必要な所だけ細かい", note: "誤差大 → 4分割", seed: 57 }, [-2.04, 2.66, 2.28], -0.22).scale.setScalar(0.4);
    return {
      update(t, on) {
        subject.update(t, on);
      },
      hud(t, on) {
        const ph = ((t / LOOP) % 1 + 1) % 1;
        return {
          tag: on ? "必要な所だけ細かい分割" : "一様な細かさの格子",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 29 · freq 10 · cycles 4`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
