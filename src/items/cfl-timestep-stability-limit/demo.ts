/* CFL条件による時間刻み制限。比較の off は「刻みが大きく計算が発散する」。 */
import * as THREE from "three";
import { addDiagram } from "../../kit/diagram";
import { fmt } from "../../kit/hud";
import { createCflTimestepStabilityLimit } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 8;
const demo: Demo = {
  id: "cfl-timestep-stability-limit",
  still: 2.80,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    const subject = createCflTimestepStabilityLimit();
    S.scene.add(subject.group);
    const mark = S.props.mark(2.45, "teal");
    S.scene.add(mark);
    S.camera.fov = 36;
    S.camera.position.set(-2.7, 3.1, 5.2);
    S.target.set(0, 1.05, 0);
    addDiagram(S.scene, { title: "CFL時間刻み制限", kind: "curve", off: "刻み大で発散", on: "条件を守り安定", note: "dt ≤ dx/|u|", seed: 1370 }, [-3.25, 2.2, -1.3], 0.42);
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
          tag: on ? "条件を守ると安定に進む" : "刻みが大きく計算が発散する",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 34 · freq 3 · cycles 1`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
