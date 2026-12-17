/* 運動視差の速度場(角速度と距離)。比較の off は「一様な速さの流れ」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createMotionParallaxVelocityField } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 5;
const demo: Demo = {
  id: "motion-parallax-velocity-field",
  still: 1.75,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    addDiagram(S.scene, { title: "運動視差の速度場", kind: "arrows", off: "一様な速さ", on: "距離で速さ変化", note: "角速度 ω=v⊥/z 近いほど速い", seed: 305 }, [-1.86, 2.43, 2.39], -0.19).scale.setScalar(0.3);
    const subject = createMotionParallaxVelocityField();
    subject.group.scale.setScalar(0.9);
    subject.group.position.set(0.8, -0.5, -0.3);
    S.scene.add(subject.group);
    const mark = S.props.mark(2.45, "teal");
    S.scene.add(mark);
    S.camera.fov = 36;
    S.camera.position.set(-2.3, 2.7, 4.7);
    S.target.set(0, 1.05, 0);
    return {
      update(t, on) {
        subject.update(t, on);
      },
      hud(t, on) {
        const ph = ((t / LOOP) % 1 + 1) % 1;
        return {
          tag: on ? "距離で速さが変わる流れ" : "一様な速さの流れ",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 48 · freq 7 · cycles 3`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
