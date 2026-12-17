/* 余弦重み半球サンプリング。比較の off は「均一に方向を引く」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createCosineHemisphereSampling } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 8;
const demo: Demo = {
  id: "cosine-hemisphere-sampling",
  still: 2.80,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    const subject = createCosineHemisphereSampling();
    subject.group.scale.setScalar(1.12);
    S.scene.add(subject.group);
    const mark = S.props.mark(2.45, "teal");
    S.scene.add(mark);
    S.camera.fov = 36;
    S.camera.position.set(-1.9, 2.85, 6.1);
    S.target.set(-0.35, 1.2, 0);
    addDiagram(S.scene, { title: "余弦重み半球抽出", kind: "arrows", off: "均一な方向", on: "法線近くに集中", note: "pdf = cosθ/π", seed: 102 }, [-2.05, 2.0, -1.0], 0.3).scale.setScalar(0.85);
    return {
      update(t, on) {
        subject.update(t, on);
      },
      hud(t, on) {
        const ph = ((t / LOOP) % 1 + 1) % 1;
        return {
          tag: on ? "法線近くに集まる方向" : "均一に方向を引く",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 40 · freq 5 · cycles 2`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
