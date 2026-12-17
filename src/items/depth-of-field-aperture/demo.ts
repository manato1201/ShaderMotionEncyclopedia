/* 絞りで被写界深度を変える。比較の off は「合焦範囲が固定されている」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createDepthOfFieldAperture } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 4;
const demo: Demo = {
  id: "depth-of-field-aperture",
  still: 1.40,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    const subject = createDepthOfFieldAperture();
    subject.group.scale.setScalar(1.12);
    S.scene.add(subject.group);
    const mark = S.props.mark(2.45, "teal");
    S.scene.add(mark);
    S.camera.fov = 36;
    S.camera.position.set(-1.9, 2.85, 6.1);
    S.target.set(-0.35, 1.2, 0);
    addDiagram(S.scene, { title: "絞りと被写界深度", kind: "split", off: "合焦範囲固定", on: "絞りで広狭する", note: "DOF ∝ f-number N", seed: 123 }, [-2.05, 2.0, -1.0], 0.3).scale.setScalar(0.85);
    return {
      update(t, on) {
        subject.update(t, on);
      },
      hud(t, on) {
        const ph = ((t / LOOP) % 1 + 1) % 1;
        return {
          tag: on ? "絞りで合焦範囲が広狭する" : "合焦範囲が固定されている",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 12 · freq 4 · cycles 1`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
