/* ローアングル(見上げて大きく)。比較の off は「目の高さから見る」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { applyPose, poseAt } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "low-angle-hero",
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

    const ped = S.props.pedestal(0.85, 0.55, "coral");
    S.scene.add(ped);
    const fig = S.props.figure("bone");
    fig.position.set(0, 0.55, 0);
    const mark = S.props.mark(0.62, "coral");
    mark.position.set(0, 0.003, 0);
    S.scene.add(fig, mark);
    const hero: THREE.Object3D = fig;
    for (let k = 0; k < 3; k++) {
      for (const sx of [-2.4, 2.4]) {
        const c = S.props.column(4.0);
        c.position.set(sx, 0, -3.2 + k * -2.4);
        S.scene.add(c);
      }
    }

    applyPose(S.camera, S.target, poseAt(0, true));

    return {
      update(t, on) {
        applyPose(S.camera, S.target, poseAt(t, on));
      },
      hud(t, on) {
        const p = poseAt(t, on);
        return {
          tag: on ? "ローアングル(高さ 0.28 で見上げる)" : "目の高さから見る",
          lines: [`カメラ高さ ${fmt.num(p.position.y)} · DIST ${fmt.num(p.position.distanceTo(p.target))}`,
            `仰角 ${fmt.deg(Math.asin((p.target.y - p.position.y) / p.position.distanceTo(p.target)) * 180 / Math.PI, 1)}`],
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
