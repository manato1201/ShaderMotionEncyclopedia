/* 往復ループ(位相を折り返す)。比較の off は「頭と尾で跳ぶループ」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createPingPongPalindromeLoop } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 10;
const demo: Demo = {
  id: "ping-pong-palindrome-loop",
  still: 3.50,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    const subject = createPingPongPalindromeLoop();
    subject.group.scale.setScalar(1.12);
    S.scene.add(subject.group);
    const mark = S.props.mark(2.45, "teal");
    S.scene.add(mark);
    S.camera.fov = 36;
    S.camera.position.set(-1.9, 2.85, 6.1);
    S.target.set(-0.35, 1.2, 0);
    addDiagram(S.scene, { title: "往復ループ折り返し", kind: "path", off: "頭尾で跳ぶ", on: "端で折り返す", note: "phase 0→1→0 triangle", seed: 347 }, [-1.95, 2.2, 0.25], 0.3).scale.setScalar(0.78);
    return {
      update(t, on) {
        subject.update(t, on);
      },
      hud(t, on) {
        const ph = ((t / LOOP) % 1 + 1) % 1;
        return {
          tag: on ? "端で折り返す往復" : "頭と尾で跳ぶループ",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 44 · freq 15 · cycles 1`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
