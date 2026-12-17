/* フィッツの法則と到達時間。比較の off は「距離と的の大きさが時間に影響しない」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createFittsLawTargeting } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 6;
const demo: Demo = {
  id: "fitts-law-targeting",
  still: 2.10,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    const subject = createFittsLawTargeting();
    S.scene.add(subject.group);
    const mark = S.props.mark(2.45, "teal");
    S.scene.add(mark);
    S.camera.fov = 36;
    S.camera.position.set(-4.55, 3.97, 7.02);
    S.target.set(-0.9, 1.2, 0);
    addDiagram(S.scene, { title: "フィッツの法則", kind: "curve", off: "距離と的が時間に影響しない", on: "遠く小さい的ほど時間がかかる", note: "MT=a+b*log2(D/W+1)", seed: 165 }, [-2.35, 2.0, -1.1], 0.38);
    return {
      update(t, on) {
        subject.update(t, on);
      },
      hud(t, on) {
        const ph = ((t / LOOP) % 1 + 1) % 1;
        return {
          tag: on ? "遠く小さい的ほど時間がかかる" : "距離と的の大きさが時間に影響しない",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 24 · freq 8 · cycles 3`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
