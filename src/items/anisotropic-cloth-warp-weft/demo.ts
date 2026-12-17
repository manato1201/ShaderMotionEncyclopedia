/* 布の異方性(縦糸・横糸・バイアス)。比較の off は「全方向に同じ伸び」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createAnisotropicClothWarpWeft } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 5;
const demo: Demo = {
  id: "anisotropic-cloth-warp-weft",
  still: 1.75,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    const subject = createAnisotropicClothWarpWeft();
    S.scene.add(subject.group);
    const mark = S.props.mark(2.45, "teal");
    S.scene.add(mark);
    S.camera.fov = 36;
    S.camera.position.set(-2.7, 3.1, 5.2);
    S.target.set(0, 1.05, 0);
    addDiagram(S.scene, { title: "布の異方性", kind: "arrows", off: "全方向に同じ伸び", on: "方向で伸び方が違う", note: "縦横=硬い 斜め=伸びる", seed: 7 }, [-1.5, 2.3, -0.1], -0.22).scale.setScalar(0.72);
    return {
      update(t, on) {
        subject.update(t, on);
      },
      hud(t, on) {
        const ph = ((t / LOOP) % 1 + 1) % 1;
        return {
          tag: on ? "方向で伸び方の違う布" : "全方向に同じ伸び",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 48 · freq 5 · cycles 1`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
