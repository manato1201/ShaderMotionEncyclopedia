/* 螺旋に寄る(スパイラルイン)。比較の off は「まっすぐ寄る」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { applyPose, poseAt } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "spiral-in-shot",
  still: 4.0,
  setup(S) {
    S.studio({
      keyAzimuth: -45,
      keyElevation: 48,
      fogNear: 10,
      fogFar: 34,
      shadowExtent: 10,
      focus: new THREE.Vector3(0, 0, -1),
    });

    const fig = S.props.figure("bone");
    fig.position.set(0, 0, 0);
    const mark = S.props.mark(0.62, "coral");
    mark.position.set(0, 0.003, 0);
    S.scene.add(fig, mark);
    const hero: THREE.Object3D = fig;
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * Math.PI * 2;
      const c = S.props.column(3.2, 0.17);
      c.position.set(Math.sin(a) * 5.0, 0, Math.cos(a) * 5.0);
      S.scene.add(c);
    }

    applyPose(S.camera, S.target, poseAt(0, true));

    return {
      update(t, on) {
        applyPose(S.camera, S.target, poseAt(t, on));
      },
      hud(t, on) {
        const p = poseAt(t, on);
        return {
          tag: on ? "螺旋に寄る(270° 回り込み)" : "まっすぐ寄る(方位 0°)",
          lines: [`方位 ${fmt.deg(Math.atan2(p.position.x, p.position.z) * 180 / Math.PI)} · 半径 ${fmt.num(Math.hypot(p.position.x, p.position.z))}`,
            `高さ ${fmt.num(p.position.y)} · FOV 40°`],
        };
      },
      select: [hero],
      backstage: {
        position: new THREE.Vector3(-9.5, 6.5, 8.5),
        target: new THREE.Vector3(0, 1, -1),
      },
    };
  },
};
export default demo;
