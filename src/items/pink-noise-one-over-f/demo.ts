/* ピンクノイズ(周波数に反比例する分布)。比較の off は「平坦な分布のざらつき」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createPinkNoiseOneOverF } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 8;
const demo: Demo = {
  id: "pink-noise-one-over-f",
  still: 2.80,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    const subject = createPinkNoiseOneOverF();
    subject.group.scale.setScalar(1.12);
    S.scene.add(subject.group);
    const mark = S.props.mark(2.45, "teal");
    S.scene.add(mark);
    S.camera.fov = 36;
    S.camera.position.set(-2.3, 2.7, 4.7);
    S.target.set(0, 1.05, 0);
    addDiagram(S.scene, { title: "ピンクノイズ 1/f", kind: "spectrum", off: "平坦な分布のざらつき", on: "うねりと細部の釣り合い", note: "振幅 ∝ 1/f", seed: 53 }, [-1.5, 2.2, 0.5], -0.19).scale.setScalar(0.55);
    return {
      update(t, on) {
        subject.update(t, on);
      },
      hud(t, on) {
        const ph = ((t / LOOP) % 1 + 1) % 1;
        return {
          tag: on ? "大きなうねりと細部の釣り合い" : "平坦な分布のざらつき",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 72 · freq 15 · cycles 1`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
