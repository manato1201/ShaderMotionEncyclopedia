/* 固定刻みとアキュムレータ。比較の off は「描画間隔で挙動が変わる」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createFixedTimestepAccumulator } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 5;
const demo: Demo = {
  id: "fixed-timestep-accumulator",
  still: 1.75,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    const subject = createFixedTimestepAccumulator();
    S.scene.add(subject.group);
    const mark = S.props.mark(2.45, "teal");
    S.scene.add(mark);
    S.camera.fov = 36;
    S.camera.position.set(-2.7, 3.1, 5.2);
    S.target.set(0, 1.05, 0);
    addDiagram(S.scene, {title: "固定刻みアキュムレータ", kind: "timeline", off: "描画間隔で挙動変化", on: "刻み一定で再現", note: "acc+=dt, h固定", seed: 172}, [-3.4, 2.2, -0.9], 0.42);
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
          tag: on ? "刻み一定で挙動が再現しやすい" : "描画間隔で挙動が変わる",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 36 · freq 5 · cycles 2`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
