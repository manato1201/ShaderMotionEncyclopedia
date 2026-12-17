/* Bスプライン(影響が近傍に限られる)。比較の off は「一点の変更が全体へ響く」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createBsplineLocalSupport } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 4;
const demo: Demo = {
  id: "bspline-local-support",
  still: 1.40,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    const subject = createBsplineLocalSupport();
    S.scene.add(subject.group);
    const mark = S.props.mark(2.45, "teal");
    S.scene.add(mark);
    addDiagram(S.scene, { title: "Bスプライン(影響が近傍に限られる)", kind: "curve", off: "一点の変更が全体へ", on: "近くの区間だけ変化", note: "3次:4区間だけ非零", seed: 67 }, [-1.6, 2.2, 0.2], -0.45).scale.setScalar(0.78);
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
          tag: on ? "近くの区間だけが変わる" : "一点の変更が全体へ響く",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 86 · freq 7 · cycles 3`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
