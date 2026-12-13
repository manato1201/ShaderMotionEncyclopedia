/* ステディカムの滑走(揺れを消して歩く)。比較の off は「歩行の上下動が残る」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { applyPose, poseAt } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "steadicam-glide",
  still: 2.5,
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
    const mark = S.props.mark(0.62, "teal");
    mark.position.set(0, 0.003, 0);
    S.scene.add(fig, mark);
    const hero: THREE.Object3D = fig;
    for (let k = 0; k < 10; k++) {
      const a = (k / 10) * Math.PI * 2;
      const c = S.props.column(3.0, 0.17);
      c.position.set(Math.sin(a) * 4.8, 0, Math.cos(a) * 4.8);
      S.scene.add(c);
    }
    const orbit = S.props.mark(3.6, "teal");
    S.scene.add(orbit);

    applyPose(S.camera, S.target, poseAt(0, true));

    return {
      update(t, on) {
        applyPose(S.camera, S.target, poseAt(t, on));
      },
      hud(t, on) {
        const p = poseAt(t, on);
        return {
          tag: on ? "ステディカム(高さ 1.55 一定で滑走)" : "歩行の上下動あり(±70mm)",
          lines: [`半径 ${fmt.num(Math.hypot(p.position.x, p.position.z))} · 高さ ${fmt.num(p.position.y)}`,
            `上下動 ${on ? "0" : "±70"}mm · 周回の速さ 2.26 m/s`],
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
