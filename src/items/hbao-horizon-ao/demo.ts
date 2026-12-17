/* HBAO(地平線角の遮蔽)。比較の off は「遮蔽を測らない環境光」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createHbaoHorizonAo } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 4;
const demo: Demo = {
  id: "hbao-horizon-ao",
  still: 1.40,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    const subject = createHbaoHorizonAo();
    S.scene.add(subject.group);
    const mark = S.props.mark(2.45, "teal");
    S.scene.add(mark);
    addDiagram(S.scene, { title: "HBAO(地平線角の遮蔽)", kind: "arrows", off: "遮蔽を測らない光", on: "地平線角で暗さ決定", note: "地平線角θhで遮蔽", seed: 214 }, [-1.6, 2.2, 0.2], -0.45).scale.setScalar(0.78);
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
          tag: on ? "地平線角で決まる暗さ" : "遮蔽を測らない環境光",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 76 · freq 5 · cycles 1`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
