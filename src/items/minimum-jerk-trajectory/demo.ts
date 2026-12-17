/* 躍度最小の滑らかな軌道。比較の off は「速度が急に立ち上がり急に止まる」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createMinimumJerkTrajectory } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 5;
const demo: Demo = {
  id: "minimum-jerk-trajectory",
  still: 1.75,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    const subject = createMinimumJerkTrajectory();
    subject.group.scale.setScalar(1.12);
    S.scene.add(subject.group);
    const mark = S.props.mark(2.45, "teal");
    S.scene.add(mark);
    S.camera.fov = 36;
    S.camera.position.set(-2.3, 2.7, 4.7);
    S.target.set(0, 1.05, 0);
    addDiagram(S.scene, { title: "躍度最小軌道", kind: "curve", off: "急発進・急停止", on: "速度が釣鐘型", note: "min ∫(d³x/dt³)²", seed: 101 }, [-2.6, 2.0, -1.2], 0.38).scale.setScalar(0.9);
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
          tag: on ? "速度が釣鐘型に変化する" : "速度が急に立ち上がり急に止まる",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 18 · freq 6 · cycles 2`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
