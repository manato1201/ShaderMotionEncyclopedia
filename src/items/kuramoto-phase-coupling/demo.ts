/* 蔵本モデルの位相結合。比較の off は「位相がばらばらのまま」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createKuramotoPhaseCoupling } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 5;
const demo: Demo = {
  id: "kuramoto-phase-coupling",
  still: 1.75,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    const subject = createKuramotoPhaseCoupling();
    S.scene.add(subject.group);
    const mark = S.props.mark(2.45, "teal");
    S.scene.add(mark);
    S.camera.fov = 36;
    S.camera.position.set(-4.55, 3.97, 7.02);
    S.target.set(-0.9, 1.2, 0);
    addDiagram(S.scene, { title: "蔵本モデルの位相結合", kind: "cycle", off: "位相がばらばらのまま", on: "結合で位相差が一定に保たれる", note: "K/N sum sin(th_j-th_i)", seed: 249 }, [-2.35, 2.0, -1.1], 0.38);
    return {
      update(t, on) {
        subject.update(t, on);
      },
      hud(t, on) {
        const ph = ((t / LOOP) % 1 + 1) % 1;
        return {
          tag: on ? "結合で位相差が一定に保たれる" : "位相がばらばらのまま",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 36 · freq 5 · cycles 2`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
