/* 回転順序とジンバルロック。比較の off は「順序を考えず軸が重なる」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createEulerOrderGimbalLock } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 5;
const demo: Demo = {
  id: "euler-order-gimbal-lock",
  still: 1.75,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    const subject = createEulerOrderGimbalLock();
    S.scene.add(subject.group);
    const mark = S.props.mark(2.45, "teal");
    S.scene.add(mark);
    S.camera.fov = 36;
    S.camera.position.set(-2.0, 3.05, 6.7);
    S.target.set(-0.35, 1.2, 0);
    addDiagram(S.scene, { title: "回転順序と軸の重なり", kind: "geometry", off: "軸が重なる", on: "中間に小可動軸", note: "pitch 90°: yaw=roll", seed: 151 }, [-2.15, 2.05, -1.0], 0.3).scale.setScalar(0.9);
    return {
      update(t, on) {
        subject.update(t, on);
      },
      hud(t, on) {
        const ph = ((t / LOOP) % 1 + 1) % 1;
        return {
          tag: on ? "可動範囲の小さい軸を中間に置く" : "順序を考えず軸が重なる",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 50 · freq 5 · cycles 3`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
