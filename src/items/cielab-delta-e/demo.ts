/* 色差ΔEの測り方。比較の off は「成分差だけで同程度に見える」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createCielabDeltaE } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 4;
const demo: Demo = {
  id: "cielab-delta-e",
  still: 1.40,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    const subject = createCielabDeltaE();
    subject.group.scale.setScalar(1.12);
    subject.group.scale.setScalar(1.12);
    S.scene.add(subject.group);
    const mark = S.props.mark(2.45, "teal");
    S.scene.add(mark);
    S.camera.fov = 36;
    S.camera.position.set(-2.3, 2.7, 4.7);
    S.target.set(0, 1.05, 0);
    addDiagram(S.scene, {title: "色差ΔE 知覚距離", kind: "geometry", off: "成分差で同程度", on: "知覚距離で差が出る", note: "ΔE=√(ΔL²+Δa²+Δb²)", seed: 88}, [-3.4, 2.2, -0.9], 0.42);
    const camOff = S.camera.position.clone().sub(S.target);
    S.target.x -= 1.5;
    S.camera.position.copy(S.target).add(camOff.multiplyScalar(1.3));
    return {
      update(t, on) {
        subject.update(t, on);
      },
      hud(t, on) {
        const ph = ((t / LOOP) % 1 + 1) % 1;
        return {
          tag: on ? "知覚座標の距離で差が分かれる" : "成分差だけで同程度に見える",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 47 · freq 4 · cycles 2`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
