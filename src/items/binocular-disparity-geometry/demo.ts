/* 両眼視差の幾何(基線と収束)。比較の off は「単眼の平らな配置」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createBinocularDisparityGeometry } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 4;
const demo: Demo = {
  id: "binocular-disparity-geometry",
  still: 1.40,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    const subject = createBinocularDisparityGeometry();
    subject.group.scale.setScalar(1.12);
    S.scene.add(subject.group);
    const mark = S.props.mark(2.45, "teal");
    S.scene.add(mark);
    S.camera.fov = 36;
    S.camera.position.set(-2.3, 2.7, 4.7);
    S.target.set(0, 1.05, 0);
    addDiagram(S.scene, { title: "両眼視差の幾何", kind: "split", off: "単眼で平らな配置", on: "ずれで前後が決まる", note: "基線B 視差∝B/Z", seed: 11 }, [-1.5, 2.2, 0.5], -0.19).scale.setScalar(0.55);
    return {
      update(t, on) {
        subject.update(t, on);
      },
      hud(t, on) {
        const ph = ((t / LOOP) % 1 + 1) % 1;
        return {
          tag: on ? "両眼のずれで前後が決まる配置" : "単眼の平らな配置",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 12 · freq 3 · cycles 1`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
