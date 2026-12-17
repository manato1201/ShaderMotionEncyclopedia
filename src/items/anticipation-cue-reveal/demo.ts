/* 予告の手がかりで視線を先に呼ぶ出現。比較の off は「予告なく突然現れる主部」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createAnticipationCueReveal } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 8;
const demo: Demo = {
  id: "anticipation-cue-reveal",
  still: 2.80,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    const subject = createAnticipationCueReveal();
    subject.group.scale.setScalar(1.12);
    S.scene.add(subject.group);
    const mark = S.props.mark(2.45, "teal");
    S.scene.add(mark);
    S.camera.fov = 36;
    S.camera.position.set(-2.3, 2.7, 4.7);
    S.target.set(0, 1.05, 0);
    addDiagram(S.scene, {title: "予告で視線を呼ぶ出現", kind: "timeline", off: "突然現れる", on: "視線が先に集まる", note: "手がかり→注視→出現", seed: 32}, [-3.4, 2.2, -0.9], 0.42);
    const camOff = S.camera.position.clone().sub(S.target);
    S.target.x -= 1.5;
    S.camera.position.copy(S.target).add(camOff.multiplyScalar(1.3));
    return {
      update(t, on) {
        subject.update(t, on);
      },
      hud(t, on) {
        const ph = ((t / LOOP) % 1 + 1) % 1;
        return {
          tag: on ? "視線が先に集まってから現れる主部" : "予告なく突然現れる主部",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 18 · freq 14 · cycles 2`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
