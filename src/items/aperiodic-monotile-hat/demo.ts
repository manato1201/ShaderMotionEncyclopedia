/* 非周期モノタイル(帽子タイル)。比較の off は「周期的に並ぶタイル」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createAperiodicMonotileHat } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 8;
const demo: Demo = {
  id: "aperiodic-monotile-hat",
  still: 2.80,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    addDiagram(S.scene, { title: "非周期モノタイル", kind: "grid", off: "周期タイル", on: "非周期のみ", note: "hat 13辺・平行移動周期なし", seed: 32 }, [-1.55, 2.26, 0.3], 0.3).scale.setScalar(0.58);
    const subject = createAperiodicMonotileHat();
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
          tag: on ? "非周期にしか並ばないタイル" : "周期的に並ぶタイル",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 60 · freq 3 · cycles 1`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
