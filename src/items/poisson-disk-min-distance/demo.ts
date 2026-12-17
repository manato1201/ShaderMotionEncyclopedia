/* 最大化ポアソン・ディスク(被覆の保証)。比較の off は「固まりと空白のある乱数配置」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createPoissonDiskMinDistance } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 6;
const demo: Demo = {
  id: "poisson-disk-min-distance",
  still: 2.10,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    addDiagram(S.scene, { title: "ポアソン・ディスク", kind: "distribution", off: "固まりと空白", on: "最小距離+被覆保証", note: "距離≥r かつ空白≤2r", seed: 354 }, [-1.55, 2.26, 0.3], 0.3).scale.setScalar(0.58);
    const subject = createPoissonDiskMinDistance();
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
          tag: on ? "最小距離と被覆を保つ最大化配置" : "固まりと空白のある乱数配置",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 72 · freq 10 · cycles 1`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
