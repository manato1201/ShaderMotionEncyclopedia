/* リトポロジーの四角形エッジフロー。比較の off は「流れのない三角形の網」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createRetopologyQuadEdgeFlow } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 10;
const demo: Demo = {
  id: "retopology-quad-edge-flow",
  still: 3.50,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    const subject = createRetopologyQuadEdgeFlow();
    subject.group.scale.setScalar(1.12);
    S.scene.add(subject.group);
    const mark = S.props.mark(2.45, "teal");
    S.scene.add(mark);
    S.camera.fov = 36;
    S.camera.position.set(-2.3, 2.7, 4.7);
    S.target.set(0, 1.05, 0);
    addDiagram(S.scene, { title: "リトポロジー", kind: "grid", off: "流れのない三角形の網", on: "四角形のエッジフロー", note: "変形方向に沿う四角形", seed: 60 }, [-1.86, 2.43, 2.39], -0.19).scale.setScalar(0.3);
    return {
      update(t, on) {
        subject.update(t, on);
      },
      hud(t, on) {
        const ph = ((t / LOOP) % 1 + 1) % 1;
        return {
          tag: on ? "変形方向に沿う四角形の流れ" : "流れのない三角形の網",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 79 · freq 12 · cycles 2`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
