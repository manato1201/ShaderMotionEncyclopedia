/* 並置で新しい意味を作る。比較の off は「画が単独で意味を持つ」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createMontageJuxtaposition } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 8;
const demo: Demo = {
  id: "montage-juxtaposition",
  still: 2.80,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    const subject = createMontageJuxtaposition();
    S.scene.add(subject.group);
    const mark = S.props.mark(2.45, "teal");
    S.scene.add(mark);
    S.camera.fov = 36;
    S.camera.position.set(-4.55, 3.97, 7.02);
    S.target.set(-0.9, 1.2, 0);
    addDiagram(S.scene, { title: "並置で意味を作る", kind: "split", off: "画が単独で意味を持つ", on: "並置で新しい意味が生まれる", note: "meaning(A,B) != A + B", seed: 298 }, [-2.35, 2.0, -1.1], 0.38);
    return {
      update(t, on) {
        subject.update(t, on);
      },
      hud(t, on) {
        const ph = ((t / LOOP) % 1 + 1) % 1;
        return {
          tag: on ? "並置で新しい意味が生まれる" : "画が単独で意味を持つ",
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
