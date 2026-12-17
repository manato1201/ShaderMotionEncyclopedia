/* 空間占拠法(誘引点による枝分かれ)。比較の off は「まっすぐな幹だけ」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createSpaceColonizationBranching } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 8;
const demo: Demo = {
  id: "space-colonization-branching",
  still: 2.80,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    const subject = createSpaceColonizationBranching();
    S.scene.add(subject.group);
    const mark = S.props.mark(2.45, "teal");
    S.scene.add(mark);
    S.camera.fov = 36;
    S.camera.position.set(-2.7, 3.1, 5.2);
    S.target.set(0, 1.05, 0);
    addDiagram(S.scene, { title: "空間占拠法", kind: "path", off: "まっすぐな幹だけ", on: "空間を埋める枝分かれ", note: "誘引点へ枝が伸びる", seed: 68 }, [-2.04, 2.66, 2.28], -0.22).scale.setScalar(0.4);
    return {
      update(t, on) {
        subject.update(t, on);
      },
      hud(t, on) {
        const ph = ((t / LOOP) % 1 + 1) % 1;
        return {
          tag: on ? "空間を埋める枝分かれ" : "まっすぐな幹だけ",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 50 · freq 11 · cycles 3`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
