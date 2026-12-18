/* 往復ループ。坂道の玉が折り返すかどうかを見る。
   比較の off は「頂上で麓へ跳ぶ」、on は「端で折り返して戻る」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { LOOP, createPingPong } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "ping-pong-palindrome-loop",
  still: 1.8,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0), shadowExtent: 6 });
    const subject = createPingPong();
    S.scene.add(subject.group);

    S.camera.fov = 36;
    S.camera.position.set(0.3, 2.2, 6.2);
    S.target.set(0, 1.1, 0);

    return {
      update(t, on) {
        subject.update(t, on);
      },
      hud(t, on) {
        return {
          tag: on ? "端で折り返して戻る" : "頂上で麓へ跳ぶ",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · ${subject.state.direction}`,
            `玉の高さ ${fmt.num(subject.state.height)}m`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
