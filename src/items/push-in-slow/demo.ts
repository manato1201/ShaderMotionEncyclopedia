/* ゆっくり寄る(プッシュイン)。比較の off は「ズームで寄る(距離は固定)」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { applyPose, poseAt } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "push-in-slow",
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
    for (let k = 0; k < 5; k++) {
      for (const sx of [-2.0, 2.0]) {
        const c = S.props.column(3.4);
        c.position.set(sx, 0, -2.4 + k * -2.0);
        S.scene.add(c);
      }
    }
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.045, 16, 128), S.mat.glow("amber", 2.4));
    ring.position.set(0, 1.9, -11.5);
    S.scene.add(ring);

    applyPose(S.camera, S.target, poseAt(0, true));

    return {
      update(t, on) {
        applyPose(S.camera, S.target, poseAt(t, on));
      },
      hud(t, on) {
        const p = poseAt(t, on);
        return {
          tag: on ? "プッシュイン(距離 6.0 → 2.3)" : "ズームだけ(距離 6.0 固定)",
          lines: [`DIST ${fmt.num(p.position.distanceTo(p.target))} · FOV ${fmt.deg(p.fov, 1)}`,
            on ? "視差あり(柱の重なりが変わる)" : "視差なし(重なりは不変)"],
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
