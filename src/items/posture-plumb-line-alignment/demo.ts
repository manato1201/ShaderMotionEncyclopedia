/* 姿勢の重力線と関節の並び。比較の off は「関節の並びが線から大きく外れる」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createPosturePlumbLineAlignment } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 8;
const demo: Demo = {
  id: "posture-plumb-line-alignment",
  still: 2.80,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    const subject = createPosturePlumbLineAlignment();
    subject.group.scale.setScalar(1.12);
    S.scene.add(subject.group);
    const mark = S.props.mark(2.45, "teal");
    S.scene.add(mark);
    addDiagram(S.scene, { title: "姿勢の重力線と関節の並び", kind: "geometry", off: "関節が線から外れる", on: "関節が重力線に並ぶ", note: "重心垂線に沿う関節列", seed: 361 }, [-1.4, 2.1, 0.2], -0.45).scale.setScalar(0.7);
    S.camera.fov = 36;
    S.camera.position.set(-2.3, 2.7, 4.7);
    S.target.set(0, 1.05, 0);
    return {
      update(t, on) {
        subject.update(t, on);
      },
      hud(t, on) {
        const ph = ((t / LOOP) % 1 + 1) % 1;
        return {
          tag: on ? "関節が重力線の近くに並ぶ" : "関節の並びが線から大きく外れる",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 32 · freq 3 · cycles 2`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
