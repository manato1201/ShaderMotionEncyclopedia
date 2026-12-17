/* インスタントラジオシティ(VPL)。比較の off は「跳ね返り光なし」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createInstantRadiosityVpl } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 8;
const demo: Demo = {
  id: "instant-radiosity-vpl",
  still: 2.80,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    const subject = createInstantRadiosityVpl();
    S.scene.add(subject.group);
    const mark = S.props.mark(2.45, "teal");
    S.scene.add(mark);
    S.camera.fov = 36;
    S.camera.position.set(-2.0, 3.05, 6.7);
    S.target.set(-0.35, 1.2, 0);
    addDiagram(S.scene, { title: "VPL:仮想光源で間接光", kind: "arrows", off: "跳ね返りなし", on: "仮想光源が照らす", note: "bounce point = light", seed: 235 }, [-2.15, 2.05, -1.0], 0.3).scale.setScalar(0.9);
    return {
      update(t, on) {
        subject.update(t, on);
      },
      hud(t, on) {
        const ph = ((t / LOOP) % 1 + 1) % 1;
        return {
          tag: on ? "仮想光源が照らす間接光" : "跳ね返り光なし",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 95 · freq 14 · cycles 3`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
