/* 頂点焼き込み放射照度。比較の off は「間接光を持たない頂点」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createVertexBakedIrradiance } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 4;
const demo: Demo = {
  id: "vertex-baked-irradiance",
  still: 1.40,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    const subject = createVertexBakedIrradiance();
    S.scene.add(subject.group);
    const mark = S.props.mark(2.45, "teal");
    S.scene.add(mark);
    S.camera.fov = 36;
    S.camera.position.set(-4.55, 3.97, 7.02);
    S.target.set(-0.9, 1.2, 0);
    addDiagram(S.scene, { title: "頂点焼き込み放射照度", kind: "distribution", off: "間接光を持たない頂点", on: "頂点色で受ける間接光", note: "E_i at vertices, interp", seed: 515 }, [-2.65, 2.25, -1.1], 0.38).scale.setScalar(0.9);
    return {
      update(t, on) {
        subject.update(t, on);
      },
      hud(t, on) {
        const ph = ((t / LOOP) % 1 + 1) % 1;
        return {
          tag: on ? "頂点色で受ける間接光" : "間接光を持たない頂点",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 64 · freq 7 · cycles 2`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
