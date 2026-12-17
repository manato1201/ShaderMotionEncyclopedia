/* Oklabの知覚均等補間。比較の off は「RGB補間で中間が濁る」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createOklabPerceptualDistance } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 10;
const demo: Demo = {
  id: "oklab-perceptual-distance",
  still: 3.50,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    const subject = createOklabPerceptualDistance();
    S.scene.add(subject.group);
    const mark = S.props.mark(2.45, "teal");
    S.scene.add(mark);
    S.camera.fov = 36;
    S.camera.position.set(-4.55, 3.97, 7.02);
    S.target.set(-0.9, 1.2, 0);
    addDiagram(S.scene, { title: "Oklab知覚均等補間", kind: "spectrum", off: "RGB補間で中間が濁る", on: "Oklab補間で明度が滑らか", note: "interp in L,a,b not RGB", seed: 319 }, [-2.35, 2.0, -1.1], 0.38);
    return {
      update(t, on) {
        subject.update(t, on);
      },
      hud(t, on) {
        const ph = ((t / LOOP) % 1 + 1) % 1;
        return {
          tag: on ? "Oklab補間で明度が滑らか" : "RGB補間で中間が濁る",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 40 · freq 15 · cycles 1`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
