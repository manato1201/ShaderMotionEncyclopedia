/* Taubin平滑化(λ-μ法)。比較の off は「ざらついた表面」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createTaubinLambdaMuSmoothing } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 10;
const demo: Demo = {
  id: "taubin-lambda-mu-smoothing",
  still: 3.50,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    const subject = createTaubinLambdaMuSmoothing();
    S.scene.add(subject.group);
    const mark = S.props.mark(2.45, "teal");
    S.scene.add(mark);
    S.camera.fov = 36;
    S.camera.position.set(-4.55, 3.97, 7.02);
    S.target.set(-0.9, 1.2, 0);
    addDiagram(S.scene, { title: "Taubin平滑化", kind: "geometry", off: "ざらついた表面", on: "体積を保って滑らかになった表面", note: "lambda>0, mu<0 net ~0", seed: 487 }, [-2.35, 2.0, -1.1], 0.38);
    return {
      update(t, on) {
        subject.update(t, on);
      },
      hud(t, on) {
        const ph = ((t / LOOP) % 1 + 1) % 1;
        return {
          tag: on ? "体積を保って滑らかになった表面" : "ざらついた表面",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 24 · freq 13 · cycles 1`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
