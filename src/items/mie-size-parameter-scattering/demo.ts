/* ミー散乱のサイズパラメータ。比較の off は「粒子径によらず同じ分布」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createMieSizeParameterScattering } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 10;
const demo: Demo = {
  id: "mie-size-parameter-scattering",
  still: 3.50,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    const subject = createMieSizeParameterScattering();
    subject.group.scale.setScalar(1.12);
    S.scene.add(subject.group);
    const mark = S.props.mark(2.45, "teal");
    S.scene.add(mark);
    S.camera.fov = 36;
    S.camera.position.set(-2.3, 2.7, 4.7);
    S.target.set(0, 1.05, 0);
    addDiagram(S.scene, { title: "ミー散乱", kind: "distribution", off: "粒子径によらず同じ", on: "大きいほど前方鋭い", note: "x=2πr/λ 前方ピーク", seed: 45 }, [-1.86, 2.43, 2.39], -0.19).scale.setScalar(0.3);
    return {
      update(t, on) {
        subject.update(t, on);
      },
      hud(t, on) {
        const ph = ((t / LOOP) % 1 + 1) % 1;
        return {
          tag: on ? "大きいほど前方ピークが鋭い" : "粒子径によらず同じ分布",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 79 · freq 16 · cycles 2`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
