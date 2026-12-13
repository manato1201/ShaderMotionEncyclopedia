/* ハイアングル(見下ろして全体を)。比較の off は「目の高さから見る」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { applyPose, poseAt } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "high-angle-overview",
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
    const mark = S.props.mark(0.62, "violet");
    mark.position.set(0, 0.003, 0);
    S.scene.add(fig, mark);
    const hero: THREE.Object3D = fig;
    for (const [x, z, ry] of [[-1.8, -1.4, 0.6], [1.9, -2.2, -0.5]] as const) {
      const f = S.props.figure("stone");
      f.position.set(x, 0, z);
      f.rotation.y = ry;
      S.scene.add(f);
    }
    for (let k = 0; k < 10; k++) {
      const a = (k / 10) * Math.PI * 2;
      const c = S.props.column(3.0, 0.17);
      c.position.set(Math.sin(a) * 5.2, 0, Math.cos(a) * 5.2);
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
          tag: on ? "ハイアングル(高さ 5.6 で見下ろす)" : "目の高さから見る",
          lines: [`カメラ高さ ${fmt.num(p.position.y)} · x ${fmt.num(p.position.x)}`,
            `俯角 ${fmt.deg(Math.asin((p.position.y - p.target.y) / p.position.distanceTo(p.target)) * 180 / Math.PI, 1)}`],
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
