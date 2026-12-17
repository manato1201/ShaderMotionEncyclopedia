/* 時間的エイリアシングと車輪の逆回転。比較の off は「実際の回転方向そのまま」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { createTemporalAliasingWagonWheel } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 10;
const demo: Demo = {
  id: "temporal-aliasing-wagon-wheel",
  still: 3.50,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    const subject = createTemporalAliasingWagonWheel();
    S.scene.add(subject.group);
    const mark = S.props.mark(2.45, "teal");
    S.scene.add(mark);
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
          tag: on ? "逆回転や静止に見える" : "実際の回転方向そのまま",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 8 · freq 6 · cycles 1`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
