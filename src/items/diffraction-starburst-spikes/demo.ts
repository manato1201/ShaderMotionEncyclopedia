/* 回折による光条(スターバースト)。比較の off は「光源が丸く滲むだけ」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createDiffractionStarburstSpikes } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 8;
const demo: Demo = {
  id: "diffraction-starburst-spikes",
  still: 2.80,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    addDiagram(S.scene, { title: "回折スターバースト", kind: "arrows", off: "丸く滲む光源", on: "等間隔の光棘", note: "棘の数=絞り羽根数×2", seed: 130 }, [-1.55, 2.26, 0.3], 0.3).scale.setScalar(0.58);
    const subject = createDiffractionStarburstSpikes();
    subject.group.scale.setScalar(1.12);
    S.scene.add(subject.group);
    const mark = S.props.mark(2.45, "teal");
    S.scene.add(mark);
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
          tag: on ? "等間隔の光の棘が伸びる" : "光源が丸く滲むだけ",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 25 · freq 3 · cycles 2`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
