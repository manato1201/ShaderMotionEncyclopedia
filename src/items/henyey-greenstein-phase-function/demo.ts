/* ヘニエイ・グリーンスタイン位相関数。比較の off は「等方散乱で角度差がない」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createHenyeyGreensteinPhaseFunction } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 6;
const demo: Demo = {
  id: "henyey-greenstein-phase-function",
  still: 2.10,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    const subject = createHenyeyGreensteinPhaseFunction();
    subject.group.scale.setScalar(1.12);
    S.scene.add(subject.group);
    const mark = S.props.mark(2.45, "teal");
    S.scene.add(mark);
    S.camera.fov = 36;
    S.camera.position.set(-4.0, 3.43, 6.35);
    S.target.set(-0.9, 1.2, 0);
    addDiagram(S.scene, { title: "HG位相関数", kind: "distribution", off: "等方散乱で角度差がない", on: "パラメータで前方へ偏る", note: "g>0: forward peak p(theta)", seed: 214 }, [-2.65, 2.30, -1.1], 0.38).scale.setScalar(0.9);
    return {
      update(t, on) {
        subject.update(t, on);
      },
      hud(t, on) {
        const ph = ((t / LOOP) % 1 + 1) % 1;
        return {
          tag: on ? "パラメータで前方へ偏る" : "等方散乱で角度差がない",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 65 · freq 10 · cycles 4`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
