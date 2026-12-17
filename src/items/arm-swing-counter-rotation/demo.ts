/* 腕振りと体幹の反回旋。比較の off は「腕と同側の脚が前に出る」。 */
import * as THREE from "three";
import { addDiagram } from "../../kit/diagram";
import { fmt } from "../../kit/hud";
import { createArmSwingCounterRotation } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 10;
const demo: Demo = {
  id: "arm-swing-counter-rotation",
  still: 3.50,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    const subject = createArmSwingCounterRotation();
    subject.group.scale.setScalar(1.12);
    S.scene.add(subject.group);
    const mark = S.props.mark(2.45, "teal");
    S.scene.add(mark);
    S.camera.fov = 36;
    S.camera.position.set(-2.3, 2.7, 4.7);
    S.target.set(0, 1.05, 0);
    addDiagram(S.scene, { title: "腕振りと反回旋", kind: "cycle", off: "同側の腕脚が前へ", on: "対側の腕脚が前へ", note: "腕と対側脚が同位相", seed: 1148 }, [-3.25, 2.2, -1.3], 0.42);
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
          tag: on ? "反対側の腕と脚が前に出る" : "腕と同側の脚が前に出る",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 40 · freq 11 · cycles 1`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
