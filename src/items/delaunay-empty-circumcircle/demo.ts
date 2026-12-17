/* 三次元ドロネー四面体分割(空球条件)。比較の off は「細長い四面体を含む分割」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createDelaunayEmptyCircumcircle } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 10;
const demo: Demo = {
  id: "delaunay-empty-circumcircle",
  still: 3.50,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    const subject = createDelaunayEmptyCircumcircle();
    subject.group.scale.setScalar(1.12);
    S.scene.add(subject.group);
    const mark = S.props.mark(2.45, "teal");
    S.scene.add(mark);
    S.camera.fov = 36;
    S.camera.position.set(-4.0, 3.43, 6.35);
    S.target.set(-0.9, 1.2, 0);
    addDiagram(S.scene, { title: "ドロネー空球条件", kind: "geometry", off: "細長い四面体を含む分割", on: "外接球が空の四面体分割", note: "no point in circumsphere", seed: 116 }, [-2.35, 2.05, -1.1], 0.38);
    return {
      update(t, on) {
        subject.update(t, on);
      },
      hud(t, on) {
        const ph = ((t / LOOP) % 1 + 1) % 1;
        return {
          tag: on ? "外接球が空の四面体分割" : "細長い四面体を含む分割",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 69 · freq 8 · cycles 4`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
