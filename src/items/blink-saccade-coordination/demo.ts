/* まばたきと視線移動の協調。比較の off は「視線が滑らかに移動する」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createBlinkSaccadeCoordination } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 4;
const demo: Demo = {
  id: "blink-saccade-coordination",
  still: 1.40,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    const subject = createBlinkSaccadeCoordination();
    subject.group.scale.setScalar(1.12);
    S.scene.add(subject.group);
    const mark = S.props.mark(2.45, "teal");
    S.scene.add(mark);
    S.camera.fov = 36;
    S.camera.position.set(-2.3, 2.7, 4.7);
    S.target.set(0, 1.05, 0);
    addDiagram(S.scene, {title: "まばたきと視線跳躍", kind: "timeline", off: "滑らかな視線移動", on: "跳躍と瞬きが同期", note: "saccade+blink", seed: 60}, [-3.4, 2.2, -0.9], 0.42);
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
          tag: on ? "跳躍とまばたきが同期する" : "視線が滑らかに移動する",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 12 · freq 10 · cycles 3`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
