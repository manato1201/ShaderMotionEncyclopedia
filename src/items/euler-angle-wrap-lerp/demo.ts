/* 角度の巻き戻し補間(最短の向きへ回る)。比較の off は「境界で大きく逆回転する」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createEulerAngleWrapLerp } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 6;
const demo: Demo = {
  id: "euler-angle-wrap-lerp",
  still: 2.10,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    addDiagram(S.scene, { title: "角度の巻き戻し補間", kind: "cycle", off: "境界で大逆回転", on: "境目を短く越える", note: "Δ=((b-a+π)mod2π)-π", seed: 151 }, [-2.02, 2.62, 2.3], -0.22).scale.setScalar(0.36);
    const subject = createEulerAngleWrapLerp();
    subject.group.scale.setScalar(0.85);
    subject.group.position.set(0.55, -0.3, 0);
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
          tag: on ? "境目を短く越える" : "境界で大きく逆回転する",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 62 · freq 15 · cycles 2`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
