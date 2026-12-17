/* 窓関数による重み付け。比較の off は「脇の山が目立つ」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createApodizationWindowWeights } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 4;
const demo: Demo = {
  id: "apodization-window-weights",
  still: 1.40,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    const subject = createApodizationWindowWeights();
    S.scene.add(subject.group);
    const mark = S.props.mark(2.45, "teal");
    S.scene.add(mark);
    S.camera.fov = 36;
    S.camera.position.set(-2.7, 3.1, 5.2);
    S.target.set(0, 1.05, 0);
    addDiagram(S.scene, { title: "窓関数による重み付け", kind: "bars", off: "脇の山が目立つ", on: "脇山が抑えられる", note: "端を弱める重み w(x)", seed: 8 }, [-1.5, 2.3, -0.1], -0.22).scale.setScalar(0.72);
    return {
      update(t, on) {
        subject.update(t, on);
      },
      hud(t, on) {
        const ph = ((t / LOOP) % 1 + 1) % 1;
        return {
          tag: on ? "脇の山が抑えられる" : "脇の山が目立つ",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 24 · freq 3 · cycles 1`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
