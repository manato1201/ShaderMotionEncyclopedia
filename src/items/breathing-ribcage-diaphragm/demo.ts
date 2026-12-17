/* 呼吸の胸郭と横隔膜の分担。比較の off は「胸だけが上下する」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createBreathingRibcageDiaphragm } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 6;
const demo: Demo = {
  id: "breathing-ribcage-diaphragm",
  still: 2.10,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    const subject = createBreathingRibcageDiaphragm();
    subject.group.scale.setScalar(1.12);
    S.scene.add(subject.group);
    const mark = S.props.mark(2.45, "teal");
    S.scene.add(mark);
    S.camera.fov = 36;
    S.camera.position.set(-4.0, 3.43, 6.35);
    S.target.set(-0.9, 1.2, 0);
    addDiagram(S.scene, { title: "呼吸:胸郭と横隔膜", kind: "cycle", off: "胸だけが上下する", on: "横隔膜と胸郭が連動する", note: "diaphragm down + ribs out", seed: 60 }, [-2.65, 2.30, -1.1], 0.38).scale.setScalar(0.9);
    return {
      update(t, on) {
        subject.update(t, on);
      },
      hud(t, on) {
        const ph = ((t / LOOP) % 1 + 1) % 1;
        return {
          tag: on ? "横隔膜と胸郭が連動する" : "胸だけが上下する",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 24 · freq 14 · cycles 1`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
