/* ブルーノイズによるレイ開始位置のずらし。比較の off は「開始位置がそろい縞が出る」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createBlueNoiseRayStartJitter } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 8;
const demo: Demo = {
  id: "blue-noise-ray-start-jitter",
  still: 2.80,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    const subject = createBlueNoiseRayStartJitter();
    subject.group.scale.setScalar(1.12);
    S.scene.add(subject.group);
    const mark = S.props.mark(2.45, "teal");
    S.scene.add(mark);
    addDiagram(S.scene, { title: "ブルーノイズによるレイ開始位置のずらし", kind: "distribution", off: "開始位置がそろい縞", on: "ずらして粒状分散", note: "高周波に誤差を分散", seed: 60 }, [-1.4, 2.1, 0.2], -0.45).scale.setScalar(0.7);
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
          tag: on ? "ずらしで縞が粒状感に分散する" : "開始位置がそろい縞が出る",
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
