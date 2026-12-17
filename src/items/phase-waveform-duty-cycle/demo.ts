/* 位相波形とデューティ比(山の幅で印象が変わる)。比較の off は「山と谷が均等な波形」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createPhaseWaveformDutyCycle } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 8;
const demo: Demo = {
  id: "phase-waveform-duty-cycle",
  still: 2.80,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    addDiagram(S.scene, { title: "位相波形とデューティ比", kind: "wave", off: "山谷均等", on: "山幅が偏る波形", note: "duty比=山の幅/周期", seed: 340 }, [-1.55, 2.26, 0.3], 0.3).scale.setScalar(0.58);
    const subject = createPhaseWaveformDutyCycle();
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
          tag: on ? "山の幅が偏った波形" : "山と谷が均等な波形",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 72 · freq 14 · cycles 1`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
