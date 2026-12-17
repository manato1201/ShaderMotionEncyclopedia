/* 手続き的歩行の足配置。比較の off は「決まった歩行を再生するだけ」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createProceduralGaitFootPlacement } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 8;
const demo: Demo = {
  id: "procedural-gait-foot-placement",
  still: 2.80,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    const subject = createProceduralGaitFootPlacement();
    subject.group.scale.setScalar(1.12);
    S.scene.add(subject.group);
    const mark = S.props.mark(2.45, "teal");
    S.scene.add(mark);
    S.camera.fov = 36;
    S.camera.position.set(-2.3, 2.7, 4.7);
    S.target.set(0, 1.05, 0);
    addDiagram(S.scene, { title: "手続き的歩行の足配置", kind: "path", off: "決まった歩行再生", on: "地形に応じて置足", note: "予測着地点+IK", seed: 112 }, [-2.3, 2.3, -1.2], 0.38).scale.setScalar(0.85);
    const camOff = S.camera.position.clone().sub(S.target);
    S.target.x -= 0.9;
    S.camera.position.copy(S.target).add(camOff.multiplyScalar(1.18));
    return {
      update(t, on) {
        subject.update(t, on);
      },
      hud(t, on) {
        const ph = ((t / LOOP) % 1 + 1) % 1;
        return {
          tag: on ? "地形に応じて足を置く" : "決まった歩行を再生するだけ",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 64 · freq 7 · cycles 1`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
