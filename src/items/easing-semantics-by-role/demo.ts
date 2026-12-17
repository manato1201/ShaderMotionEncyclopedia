/* 役割によるイージングの意味付け。比較の off は「場面ごとに曲線がばらばら」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createEasingSemanticsByRole } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 5;
const demo: Demo = {
  id: "easing-semantics-by-role",
  still: 1.75,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    const subject = createEasingSemanticsByRole();
    subject.group.scale.setScalar(0.95);
    subject.group.position.set(0.55, -0.3, -0.2);
    S.scene.add(subject.group);
    const mark = S.props.mark(2.45, "teal");
    S.scene.add(mark);
    S.camera.fov = 36;
    S.camera.position.set(-2.3, 2.7, 4.7);
    S.target.set(0, 1.05, 0);
    addDiagram(S.scene, { title: "役割によるイージング", kind: "curve", off: "場面ごとにばらばら", on: "役割ごとに曲線固定", note: "役割 → 曲線を固定", seed: 24 }, [-1.86, 2.43, 2.39], -0.19).scale.setScalar(0.3);
    return {
      update(t, on) {
        subject.update(t, on);
      },
      hud(t, on) {
        const ph = ((t / LOOP) % 1 + 1) % 1;
        return {
          tag: on ? "役割ごとに曲線が固定" : "場面ごとに曲線がばらばら",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 54 · freq 9 · cycles 3`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
