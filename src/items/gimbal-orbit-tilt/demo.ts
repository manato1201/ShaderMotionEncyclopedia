/* ジンバルの回り込みと俯き。比較の off は「手持ちのまま回り込む」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { applyPose, poseAt } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "gimbal-orbit-tilt",
  still: 5.0,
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
    const mark = S.props.mark(0.62, "amber");
    mark.position.set(0, 0.003, 0);
    S.scene.add(fig, mark);
    const hero: THREE.Object3D = fig;
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * Math.PI * 2;
      const c = S.props.column(3.1, 0.17);
      c.position.set(Math.sin(a) * 5.0, 0, Math.cos(a) * 5.0);
      S.scene.add(c);
    }
    const orbit = S.props.mark(4.4, "amber");
    S.scene.add(orbit);

    applyPose(S.camera, S.target, poseAt(0, true));

    return {
      update(t, on) {
        applyPose(S.camera, S.target, poseAt(t, on));
      },
      hud(t, on) {
        const p = poseAt(t, on);
        return {
          tag: on ? "ジンバル(水平を保って回り込む)" : "手持ちの揺れあり",
          lines: [`方位 ${fmt.deg(Math.atan2(p.position.x, p.position.z) * 180 / Math.PI)} · 高さ ${fmt.num(p.position.y)}`,
            `半径 ${fmt.num(Math.hypot(p.position.x, p.position.z))} · 傾き 0°`],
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
