/* ちらつき融合と残像の持続。比較の off は「明滅がはっきり見える」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createFlickerFusionThreshold } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 5;
const demo: Demo = {
  id: "flicker-fusion-threshold",
  still: 1.75,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    const subject = createFlickerFusionThreshold();
    subject.group.scale.setScalar(1.12);
    S.scene.add(subject.group);
    const mark = S.props.mark(2.45, "teal");
    S.scene.add(mark);
    addDiagram(S.scene, { title: "ちらつき融合と残像の持続", kind: "wave", off: "明滅がはっきり見える", on: "融合し連続に見える", note: "CFF約50Hz超で融合", seed: 172 }, [-1.4, 2.1, 0.2], -0.45).scale.setScalar(0.7);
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
          tag: on ? "融合して連続に見える" : "明滅がはっきり見える",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 55 · freq 12 · cycles 1`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
