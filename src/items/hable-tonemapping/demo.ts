/* Hableトーンマッピング。比較の off は「一つの曲線で両端が決まる」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createHableTonemapping } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 6;
const demo: Demo = {
  id: "hable-tonemapping",
  still: 2.10,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    const subject = createHableTonemapping();
    subject.group.scale.setScalar(1.12);
    S.scene.add(subject.group);
    const mark = S.props.mark(2.45, "teal");
    S.scene.add(mark);
    S.camera.fov = 36;
    S.camera.position.set(-1.9, 2.85, 6.1);
    S.target.set(-0.35, 1.2, 0);
    addDiagram(S.scene, { title: "Hableトーン曲線", kind: "curve", off: "両端が連動", on: "肩/つま先を調整", note: "coefficients A..F", seed: 207 }, [-1.95, 2.38, 0.25], 0.3).scale.setScalar(0.78);
    return {
      update(t, on) {
        subject.update(t, on);
      },
      hud(t, on) {
        const ph = ((t / LOOP) % 1 + 1) % 1;
        return {
          tag: on ? "つま先と肩の形を係数で寄せられる" : "一つの曲線で両端が決まる",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 96 · freq 11 · cycles 1`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
