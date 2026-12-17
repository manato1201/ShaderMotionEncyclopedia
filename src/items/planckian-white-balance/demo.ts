/* 黒体軌跡とホワイトバランス。比較の off は「色被りが残る」。 */
import * as THREE from "three";
import { addDiagram } from "../../kit/diagram";
import { fmt } from "../../kit/hud";
import { createPlanckianWhiteBalance } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 10;
const demo: Demo = {
  id: "planckian-white-balance",
  still: 3.50,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    const subject = createPlanckianWhiteBalance();
    subject.group.scale.setScalar(1.12);
    S.scene.add(subject.group);
    const mark = S.props.mark(2.45, "teal");
    S.scene.add(mark);
    S.camera.fov = 36;
    S.camera.position.set(-2.3, 2.7, 4.7);
    S.target.set(0, 1.05, 0);
    addDiagram(S.scene, { title: "黒体軌跡とWB", kind: "spectrum", off: "色被りが残る", on: "白が中立に戻る", note: "黒体軌跡 2700→6500K", seed: 2813 }, [-3.25, 2.2, -1.3], 0.42);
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
          tag: on ? "白が中立に戻る" : "色被りが残る",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 75 · freq 16 · cycles 2`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
