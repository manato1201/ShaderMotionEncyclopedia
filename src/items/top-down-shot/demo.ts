/* 真上から見る(トップダウン)。比較の off は「目の高さから見る」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { applyPose, poseAt } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "top-down-shot",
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
    const mark = S.props.mark(0.62, "amber");
    mark.position.set(0, 0.003, 0);
    S.scene.add(fig, mark);
    const hero: THREE.Object3D = fig;
    for (const r of [1.2, 2.2, 3.2]) S.scene.add(S.props.mark(r, "amber"));
    for (let i = -2; i <= 2; i++) {
      for (let j = -2; j <= 2; j++) {
        if (i === 0 && j === 0) continue;
        const b = S.props.block(0.55, 0.35 + ((i + j + 4) % 3) * 0.3, 0.55,
          S.mat.ceramic((i + j) % 2 === 0 ? "bone" : "stone"));
        b.position.set(i * 1.5, 0, j * 1.5);
        S.scene.add(b);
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
          tag: on ? "真上から見る(高さ 7.5 → 5.6)" : "目の高さから見る",
          lines: [`高さ ${fmt.num(p.position.y)} · x ${fmt.num(p.position.x)}`,
            `俯角 ${fmt.deg(Math.atan2(p.position.y - p.target.y, Math.hypot(p.position.x - p.target.x, p.position.z - p.target.z)) * 180 / Math.PI, 1)}${on ? "(真上から少しずれ)" : "(目の高さ)"}`],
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
