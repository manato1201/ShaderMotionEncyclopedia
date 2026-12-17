/* ランダムウォーク表面下散乱。比較の off は「近似式では薄部が合わない」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createRandomWalkSubsurfaceScattering } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 4;
const demo: Demo = {
  id: "random-walk-subsurface-scattering",
  still: 1.40,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    const subject = createRandomWalkSubsurfaceScattering();
    S.scene.add(subject.group);
    const mark = S.props.mark(2.45, "teal");
    S.scene.add(mark);
    S.camera.fov = 36;
    S.camera.position.set(-2.7, 3.1, 5.2);
    S.target.set(0, 1.05, 0);
    addDiagram(S.scene, { title: "ランダムウォークSSS", kind: "path", off: "近似では薄部が合わない", on: "経路追跡で薄部も合う", note: "内部散乱の経路を追跡", seed: 58 }, [-1.5, 2.3, -0.1], -0.22).scale.setScalar(0.72);
    return {
      update(t, on) {
        subject.update(t, on);
      },
      hud(t, on) {
        const ph = ((t / LOOP) % 1 + 1) % 1;
        return {
          tag: on ? "経路追跡で薄部も表せる" : "近似式では薄部が合わない",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 102 · freq 8 · cycles 2`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
