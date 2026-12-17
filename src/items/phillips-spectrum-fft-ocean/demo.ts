/* フィリップススペクトルのFFT海洋。比較の off は「単一波では規則的過ぎる」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createPhillipsSpectrumFftOcean } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 10;
const demo: Demo = {
  id: "phillips-spectrum-fft-ocean",
  still: 3.50,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    const subject = createPhillipsSpectrumFftOcean();
    S.scene.add(subject.group);
    const mark = S.props.mark(2.45, "teal");
    S.scene.add(mark);
    S.camera.fov = 36;
    S.camera.position.set(-2.7, 3.1, 5.2);
    S.target.set(0, 1.05, 0);
    addDiagram(S.scene, { title: "Phillips FFT海洋", kind: "spectrum", off: "単一波で規則的", on: "不規則な海", note: "P(k)∝exp(-1/(kL)²)/k⁴", seed: 108 }, [-2.6, 2.0, -1.2], 0.38).scale.setScalar(0.9);
    const camOff = S.camera.position.clone().sub(S.target);
    S.target.x -= 0.9;
    S.camera.position.copy(S.target).add(camOff.multiplyScalar(1.18));
    return {
      update(t, on) {
        subject.update(t, on);
      },
      hud(t, on) {
        const ph = ((t / LOOP) % 1 + 1) % 1;
        return {
          tag: on ? "スペクトル合成で不規則な海になる" : "単一波では規則的過ぎる",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 95 · freq 5 · cycles 1`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
