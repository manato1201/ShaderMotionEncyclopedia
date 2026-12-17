/* 下位蜃気楼と屈折率勾配。比較の off は「地面がそのまま見える」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createInferiorMirageGradient } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 8;
const demo: Demo = {
  id: "inferior-mirage-gradient",
  still: 2.80,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    const subject = createInferiorMirageGradient();
    S.scene.add(subject.group);
    const mark = S.props.mark(2.45, "teal");
    S.scene.add(mark);
    addDiagram(S.scene, { title: "下位蜃気楼と屈折率勾配", kind: "layers", off: "地面がそのまま見える", on: "空映る水面状の帯", note: "温度勾配→屈折率勾配", seed: 235 }, [-1.6, 2.2, 0.2], -0.45).scale.setScalar(0.78);
    S.camera.fov = 36;
    S.camera.position.set(-2.7, 3.1, 5.2);
    S.target.set(0, 1.05, 0);
    return {
      update(t, on) {
        subject.update(t, on);
      },
      hud(t, on) {
        const ph = ((t / LOOP) % 1 + 1) % 1;
        return {
          tag: on ? "空が映る水面状の帯" : "地面がそのまま見える",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 80 · freq 7 · cycles 2`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
