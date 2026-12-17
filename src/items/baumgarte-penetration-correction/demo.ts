/* バウムガルト安定化(めり込み修正)。比較の off は「めり込みが蓄積する」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createBaumgartePenetrationCorrection } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 10;
const demo: Demo = {
  id: "baumgarte-penetration-correction",
  still: 3.50,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    const subject = createBaumgartePenetrationCorrection();
    subject.group.scale.setScalar(1.12);
    S.scene.add(subject.group);
    const mark = S.props.mark(2.45, "teal");
    S.scene.add(mark);
    S.camera.fov = 36;
    S.camera.position.set(-2.3, 2.7, 4.7);
    S.target.set(0, 1.05, 0);
    addDiagram(S.scene, { title: "バウムガルト安定化", kind: "curve", off: "めり込みが蓄積", on: "深さに応じて押し戻す", note: "押し戻し ∝ めり込み深さ", seed: 10 }, [-1.82, 2.38, 2.35], -0.19).scale.setScalar(0.29);
    return {
      update(t, on) {
        subject.update(t, on);
      },
      hud(t, on) {
        const ph = ((t / LOOP) % 1 + 1) % 1;
        return {
          tag: on ? "めり込みに応じて押し戻す" : "めり込みが蓄積する",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 90 · freq 12 · cycles 4`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
