/* 引いて見せる(プルバック)。比較の off は「ズームアウトだけ」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { applyPose, poseAt } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "pull-back-reveal",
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
    for (let k = 0; k < 4; k++) {
      for (const sx of [-2.6, 2.6]) {
        const c = S.props.column(3.4);
        c.position.set(sx, 0, -3.0 + k * -2.2);
        S.scene.add(c);
      }
    }
    for (const sx of [-1.7, 1.7]) {
      const c = S.props.column(3.6);
      c.position.set(sx, 0, 1.5);
      S.scene.add(c);
    }
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.045, 16, 128), S.mat.glow("violet", 2.4));
    ring.position.set(0, 1.9, -11);
    S.scene.add(ring);

    applyPose(S.camera, S.target, poseAt(0, true));

    return {
      update(t, on) {
        applyPose(S.camera, S.target, poseAt(t, on));
      },
      hud(t, on) {
        const p = poseAt(t, on);
        return {
          tag: on ? "プルバック(z 2.2 → 6.0)" : "ズームアウトだけ(FOV 40° → 78°)",
          lines: [`DIST ${fmt.num(p.position.distanceTo(p.target))} · 高さ ${fmt.num(p.position.y)}`,
            `FOV ${fmt.deg(p.fov, 1)}${on ? "(一定)" : ""}`],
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
