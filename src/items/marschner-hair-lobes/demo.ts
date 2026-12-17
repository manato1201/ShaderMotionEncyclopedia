/* マルシュナーの髪の三成分。比較の off は「帯が一本の髪の艶」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createMarschnerHairLobes } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 6;
const demo: Demo = {
  id: "marschner-hair-lobes",
  still: 2.10,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    const subject = createMarschnerHairLobes();
    S.scene.add(subject.group);
    const mark = S.props.mark(2.45, "teal");
    S.scene.add(mark);
    S.camera.fov = 36;
    S.camera.position.set(-2.7, 3.1, 5.2);
    S.target.set(0, 1.05, 0);
    addDiagram(S.scene, { title: "マルシュナーの髪", kind: "bars", off: "帯が一本の艶", on: "色の違う二本の帯", note: "R / TT / TRT 3成分", seed: 44 }, [-1.5, 2.3, -0.1], -0.22).scale.setScalar(0.72);
    return {
      update(t, on) {
        subject.update(t, on);
      },
      hud(t, on) {
        const ph = ((t / LOOP) % 1 + 1) % 1;
        return {
          tag: on ? "色の違う二本の帯" : "帯が一本の髪の艶",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 32 · freq 12 · cycles 1`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
