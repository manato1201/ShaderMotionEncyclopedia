/* 曲率キーによる出現(稜線から面へ)。比較の off は「全体が一様に現れる立体」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createCurvatureKeyReveal } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 8;
const demo: Demo = {
  id: "curvature-key-reveal",
  still: 2.80,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    const subject = createCurvatureKeyReveal();
    subject.group.scale.setScalar(1.12);
    S.scene.add(subject.group);
    const mark = S.props.mark(2.45, "teal");
    S.scene.add(mark);
    S.camera.fov = 36;
    S.camera.position.set(-4.0, 3.43, 6.35);
    S.target.set(-0.9, 1.2, 0);
    addDiagram(S.scene, { title: "曲率キーで出現", kind: "bars", off: "全体が一様に現れる", on: "稜線から現れる", note: "reveal when kappa > thr", seed: 109 }, [-2.35, 2.05, -1.1], 0.38);
    return {
      update(t, on) {
        subject.update(t, on);
      },
      hud(t, on) {
        const ph = ((t / LOOP) % 1 + 1) % 1;
        return {
          tag: on ? "稜線から現れる立体" : "全体が一様に現れる立体",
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
