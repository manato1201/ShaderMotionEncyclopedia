/* アルファ・トゥ・カバレッジ。比較の off は「閾値で硬く切り抜かれる縁」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createAlphaToCoverage } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 10;
const demo: Demo = {
  id: "alpha-to-coverage",
  still: 3.50,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    const subject = createAlphaToCoverage();
    subject.group.scale.setScalar(1.12);
    S.scene.add(subject.group);
    const mark = S.props.mark(2.45, "teal");
    S.scene.add(mark);
    S.camera.fov = 36;
    S.camera.position.set(-1.9, 2.85, 6.1);
    S.target.set(-0.35, 1.2, 0);
    addDiagram(S.scene, { title: "α→被覆サンプル数", kind: "grid", off: "閾値で硬い縁", on: "被覆率で透ける", note: "alpha = covered / N samples", seed: 18 }, [-2.05, 2.0, -1.0], 0.3).scale.setScalar(0.85);
    return {
      update(t, on) {
        subject.update(t, on);
      },
      hud(t, on) {
        const ph = ((t / LOOP) % 1 + 1) % 1;
        return {
          tag: on ? "被覆割合で柔らかく透ける縁" : "閾値で硬く切り抜かれる縁",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 68 · freq 10 · cycles 1`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
