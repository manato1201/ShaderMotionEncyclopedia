/* ジャイロイド(周期曲面・極小曲面の近似)。比較の off は「平坦な面」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createGyroidTriplyPeriodicSurface } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 10;
const demo: Demo = {
  id: "gyroid-triply-periodic-surface",
  still: 3.50,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    addDiagram(S.scene, { title: "ジャイロイド", kind: "wave", off: "平坦な面", on: "絡む周期曲面", note: "sinx·cosy+…=0 三方向周期", seed: 207 }, [-1.55, 2.26, 0.3], 0.3).scale.setScalar(0.58);
    const subject = createGyroidTriplyPeriodicSurface();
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
          tag: on ? "絡み合う周期的な曲面" : "平坦な面",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 47 · freq 10 · cycles 2`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
