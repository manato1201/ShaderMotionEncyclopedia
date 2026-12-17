/* 等方リメッシュ(辺操作)。比較の off は「辺長のばらついた網」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createIsotropicRemeshingEdgeOperations } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 6;
const demo: Demo = {
  id: "isotropic-remeshing-edge-operations",
  still: 2.10,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    addDiagram(S.scene, { title: "等方リメッシュ", kind: "grid", off: "辺長ばらつく網", on: "均一辺長の網", note: "split/collapse/flipで辺長L", seed: 242 }, [-1.55, 2.26, 0.3], 0.3).scale.setScalar(0.58);
    const subject = createIsotropicRemeshingEdgeOperations();
    S.scene.add(subject.group);
    const mark = S.props.mark(2.45, "teal");
    S.scene.add(mark);
    S.camera.fov = 36;
    S.camera.position.set(-2.7, 3.1, 5.2);
    S.target.set(0, 1.05, 0);
    return {
      update(t, on) {
        subject.update(t, on);
      },
      hud(t, on) {
        const ph = ((t / LOOP) % 1 + 1) % 1;
        return {
          tag: on ? "均一な辺長の網" : "辺長のばらついた網",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 65 · freq 10 · cycles 4`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
