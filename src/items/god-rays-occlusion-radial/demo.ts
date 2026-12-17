/* ゴッドレイ(遮蔽マスクの放射集積)。比較の off は「光源の周りが均一に明るい」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createGodRaysOcclusionRadial } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 8;
const demo: Demo = {
  id: "god-rays-occlusion-radial",
  still: 2.80,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    const subject = createGodRaysOcclusionRadial();
    subject.group.scale.setScalar(1.12);
    S.scene.add(subject.group);
    const mark = S.props.mark(2.45, "teal");
    S.scene.add(mark);
    S.camera.fov = 36;
    S.camera.position.set(-1.9, 2.85, 6.1);
    S.target.set(-0.35, 1.2, 0);
    addDiagram(S.scene, { title: "ゴッドレイ放射集積", kind: "arrows", off: "均一に明るい", on: "隙間方向に筋", note: "Σ mask toward sun", seed: 200 }, [-2.05, 2.0, -1.0], 0.3).scale.setScalar(0.85);
    return {
      update(t, on) {
        subject.update(t, on);
      },
      hud(t, on) {
        const ph = ((t / LOOP) % 1 + 1) % 1;
        return {
          tag: on ? "隙間の方向へ筋が伸びる" : "光源の周りが均一に明るい",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 90 · freq 15 · cycles 3`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
