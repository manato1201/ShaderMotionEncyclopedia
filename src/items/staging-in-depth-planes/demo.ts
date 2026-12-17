/* 奥行きの面に演技を分ける。比較の off は「全要素が同じ距離にある」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createStagingInDepthPlanes } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 4;
const demo: Demo = {
  id: "staging-in-depth-planes",
  still: 1.40,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    const subject = createStagingInDepthPlanes();
    S.scene.add(subject.group);
    const mark = S.props.mark(2.45, "teal");
    S.scene.add(mark);
    S.camera.fov = 36;
    S.camera.position.set(-2.7, 3.1, 5.2);
    S.target.set(0, 1.05, 0);
    addDiagram(S.scene, { title: "奥行きの面に演技を分ける", kind: "layers", off: "全要素が同じ距離", on: "層ごとに別の動き", note: "前・中・奥で同時進行", seed: 71 }, [-2.04, 2.66, 2.28], -0.22).scale.setScalar(0.4);
    return {
      update(t, on) {
        subject.update(t, on);
      },
      hud(t, on) {
        const ph = ((t / LOOP) % 1 + 1) % 1;
        return {
          tag: on ? "層ごとに別の動きが起きる" : "全要素が同じ距離にある",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 48 · freq 13 · cycles 2`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
