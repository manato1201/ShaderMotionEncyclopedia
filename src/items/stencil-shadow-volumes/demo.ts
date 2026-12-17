/* ステンシル影ボリューム。比較の off は「影の立体がない」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createStencilShadowVolumes } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 4;
const demo: Demo = {
  id: "stencil-shadow-volumes",
  still: 1.40,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    const subject = createStencilShadowVolumes();
    S.scene.add(subject.group);
    const mark = S.props.mark(2.45, "teal");
    S.scene.add(mark);
    S.camera.fov = 36;
    S.camera.position.set(-2.7, 3.1, 5.2);
    S.target.set(0, 1.05, 0);
    addDiagram(S.scene, { title: "ステンシル影ボリューム", kind: "geometry", off: "影の立体なし", on: "立体内が影", note: "前面+1/背面-1 計数", seed: 127 }, [-2.6, 2.0, -1.2], 0.38).scale.setScalar(0.9);
    const camOff = S.camera.position.clone().sub(S.target);
    S.target.x -= 0.9;
    S.camera.position.copy(S.target).add(camOff.multiplyScalar(1.18));
    return {
      update(t, on) {
        subject.update(t, on);
      },
      hud(t, on) {
        const ph = ((t / LOOP) % 1 + 1) % 1;
        return {
          tag: on ? "立体の内側が影になる" : "影の立体がない",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 51 · freq 14 · cycles 2`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
