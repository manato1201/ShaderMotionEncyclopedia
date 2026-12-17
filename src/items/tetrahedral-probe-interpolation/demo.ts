/* 四面体プローブ補間。比較の off は「規則格子のプローブ」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { addDiagram } from "../../kit/diagram";
import { createTetrahedralProbeInterpolation } from "./three";
import type { Demo } from "../../demos/types";

export const LOOP = 10;
const demo: Demo = {
  id: "tetrahedral-probe-interpolation",
  still: 3.50,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0) });
    const subject = createTetrahedralProbeInterpolation();
    subject.group.scale.setScalar(0.88);
    subject.group.position.set(0.65, -0.6, 0);
    S.scene.add(subject.group);
    const mark = S.props.mark(2.45, "teal");
    S.scene.add(mark);
    S.camera.fov = 36;
    S.camera.position.set(-2.7, 3.1, 5.2);
    S.target.set(0, 1.05, 0);
    addDiagram(S.scene, { title: "四面体プローブ補間", kind: "geometry", off: "規則格子のプローブ", on: "不規則配置のプローブ", note: "重心座標で4点補間", seed: 74 }, [-2.02, 2.62, 2.3], -0.22).scale.setScalar(0.36);
    return {
      update(t, on) {
        subject.update(t, on);
      },
      hud(t, on) {
        const ph = ((t / LOOP) % 1 + 1) % 1;
        return {
          tag: on ? "形に合わせた不規則配置" : "規則格子のプローブ",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · phase ${fmt.num(ph, 2)}`,
            `count 67 · freq 8 · cycles 3`,
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
