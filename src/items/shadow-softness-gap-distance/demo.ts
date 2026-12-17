/* 影のぼけ幅による隙間の距離の読み。比較の off は「ぼけ幅が一定の影」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createShadowSoftnessGapDistance } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 6;
const demo: Demo = {
  id: "shadow-softness-gap-distance",
  still: 2.10,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    const subject = createShadowSoftnessGapDistance();
    subject.group.scale.setScalar(0.95);
    subject.group.position.set(0.7, -0.45, -0.25);
    S.scene.add(subject.group);
    const mark = S.props.mark(2.45, "teal");
    S.scene.add(mark);
    S.camera.fov = 36;
    S.camera.position.set(-2.3, 2.7, 4.7);
    S.target.set(0, 1.05, 0);
    addDiagram(S.scene, { title: "影のぼけ幅と隙間", kind: "curve", off: "ぼけ幅が一定の影", on: "距離でぼけ幅が変わる", note: "ぼけ幅 ∝ 隙間の距離", seed: 65 }, [-1.86, 2.43, 2.39], -0.19).scale.setScalar(0.3);
    return {
      update(t, on) {
        subject.update(t, on);
      },
      hud(t, on) {
        const ph = ((t / LOOP) % 1 + 1) % 1;
        return {
          tag: on ? "距離でぼけ幅が変わる影" : "ぼけ幅が一定の影",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 18 · freq 13 · cycles 3`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
