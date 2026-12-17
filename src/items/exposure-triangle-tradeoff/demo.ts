/* 露出の三要素の綱引き。比較の off は「一つの条件だけで明るさが決まる」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createExposureTriangleTradeoff } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 6;
const demo: Demo = {
  id: "exposure-triangle-tradeoff",
  still: 2.10,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    addDiagram(S.scene, { title: "露出の三要素", kind: "geometry", off: "1条件で決定", on: "3条件配分で性格変化", note: "絞り/SS/ISO EV一定で交換", seed: 158 }, [-1.86, 2.43, 2.39], -0.19).scale.setScalar(0.3);
    const subject = createExposureTriangleTradeoff();
    subject.group.scale.setScalar(0.95);
    subject.group.position.set(0.55, -0.3, -0.2);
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
          tag: on ? "三条件の配分で性格が変わる" : "一つの条件だけで明るさが決まる",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 28 · freq 5 · cycles 4`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
