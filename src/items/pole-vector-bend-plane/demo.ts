/* ポールベクターと屈曲平面。比較の off は「肘の向きが勝手に決まる」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createPoleVectorBendPlane } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 4;
const demo: Demo = {
  id: "pole-vector-bend-plane",
  still: 1.40,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    const subject = createPoleVectorBendPlane();
    S.scene.add(subject.group);
    const mark = S.props.mark(2.45, "teal");
    S.scene.add(mark);
    S.camera.fov = 36;
    S.camera.position.set(-2.7, 3.1, 5.2);
    S.target.set(0, 1.05, 0);
    addDiagram(S.scene, { title: "ポールベクター", kind: "geometry", off: "肘の向きが勝手", on: "補助点で指定", note: "屈曲平面=3点で定義", seed: 110 }, [-2.6, 2.0, -1.2], 0.38).scale.setScalar(0.9);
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
          tag: on ? "補助点で曲がる向きを指定" : "肘の向きが勝手に決まる",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 47 · freq 8 · cycles 2`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
