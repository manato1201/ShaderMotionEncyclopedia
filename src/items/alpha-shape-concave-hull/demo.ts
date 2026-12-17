/* アルファシェイプ(凹んだ外形)。比較の off は「凸に包んだ外形」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createAlphaShapeConcaveHull } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 6;
const demo: Demo = {
  id: "alpha-shape-concave-hull",
  still: 2.10,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    addDiagram(S.scene, { title: "アルファシェイプ", kind: "geometry", off: "凸包", on: "凹みを残す", note: "半径α球が空で接する辺", seed: 18 }, [-1.55, 2.26, 0.3], 0.3).scale.setScalar(0.58);
    const subject = createAlphaShapeConcaveHull();
    subject.group.scale.setScalar(1.12);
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
          tag: on ? "凹みを残した外形" : "凸に包んだ外形",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 90 · freq 11 · cycles 3`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
