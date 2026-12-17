/* フローノイズ(勾配を回す)。比較の off は「静止したうねり」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createFlowNoiseAdvected } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 6;
const demo: Demo = {
  id: "flow-noise-advected",
  still: 2.10,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    addDiagram(S.scene, { title: "フローノイズ", kind: "wave", off: "静止したうねり", on: "流れて変形", note: "勾配を回し移流させる", seed: 172 }, [-1.86, 2.43, 2.39], -0.19).scale.setScalar(0.3);
    const subject = createFlowNoiseAdvected();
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
          tag: on ? "流れて変形するうねり" : "静止したうねり",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 90 · freq 15 · cycles 3`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
