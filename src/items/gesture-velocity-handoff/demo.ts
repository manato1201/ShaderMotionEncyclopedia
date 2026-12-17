/* ジェスチャ速度の受け渡し。比較の off は「離すと決まった速度で始まる」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createGestureVelocityHandoff } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 10;
const demo: Demo = {
  id: "gesture-velocity-handoff",
  still: 3.50,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    const subject = createGestureVelocityHandoff();
    S.scene.add(subject.group);
    const mark = S.props.mark(2.45, "teal");
    S.scene.add(mark);
    addDiagram(S.scene, { title: "ジェスチャ速度の受け渡し", kind: "path", off: "決まった速度で開始", on: "離した速度が初速", note: "初速=離脱時の速度", seed: 200 }, [-1.6, 2.2, 0.2], -0.45).scale.setScalar(0.78);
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
          tag: on ? "離した速度が初速になる" : "離すと決まった速度で始まる",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 40 · freq 7 · cycles 1`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
