/* 知覚粗さの二乗リマップ。比較の off は「低粗さで急変する艶」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createPerceptualRoughnessRemap } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 4;
const demo: Demo = {
  id: "perceptual-roughness-remap",
  still: 1.40,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    const subject = createPerceptualRoughnessRemap();
    S.scene.add(subject.group);
    const mark = S.props.mark(2.45, "teal");
    S.scene.add(mark);
    addDiagram(S.scene, { title: "知覚粗さの二乗リマップ", kind: "curve", off: "低粗さで急変する艶", on: "均等に変わる艶", note: "α=知覚粗さ²", seed: 333 }, [-1.6, 2.2, 0.2], -0.45).scale.setScalar(0.78);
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
          tag: on ? "均等に変わる艶" : "低粗さで急変する艶",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 64 · freq 4 · cycles 4`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
