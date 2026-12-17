/* プローブ格子の三線形補間。比較の off は「場所によらない環境光」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createProbeVolumeTrilinear } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 8;
const demo: Demo = {
  id: "probe-volume-trilinear",
  still: 2.80,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    const subject = createProbeVolumeTrilinear();
    S.scene.add(subject.group);
    const mark = S.props.mark(2.45, "teal");
    S.scene.add(mark);
    S.camera.fov = 36;
    S.camera.position.set(-2.7, 3.1, 5.2);
    S.target.set(0, 1.05, 0);
    addDiagram(S.scene, { title: "プローブ三線形補間", kind: "grid", off: "場所によらない環境光", on: "位置で混ざる環境光", note: "8頂点を三線形補間", seed: 56 }, [-2.05, 2.68, 2.3], -0.22).scale.setScalar(0.37);
    return {
      update(t, on) {
        subject.update(t, on);
      },
      hud(t, on) {
        const ph = ((t / LOOP) % 1 + 1) % 1;
        return {
          tag: on ? "位置で混ざる環境光" : "場所によらない環境光",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 25 · freq 6 · cycles 1`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
