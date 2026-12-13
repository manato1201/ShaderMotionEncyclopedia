/* 望遠の圧縮(奥行きが詰まる)。比較の off は「広角で近くから」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { applyPose, poseAt } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "telephoto-compression",
  still: 4.0,
  setup(S) {
    S.studio({
      keyAzimuth: -45,
      keyElevation: 48,
      fogNear: 14,
      fogFar: 42,
      shadowExtent: 10,
      focus: new THREE.Vector3(0, 0, -1),
    });

    const fig = S.props.figure("bone");
    fig.position.set(0, 0, 0);
    const mark = S.props.mark(0.62, "amber");
    mark.position.set(0, 0.003, 0);
    S.scene.add(fig, mark);
    const hero: THREE.Object3D = fig;
    for (let k = 0; k < 6; k++) {
      for (const sx of [-1.9, 1.9]) {
        const c = S.props.column(3.6);
        c.position.set(sx, 0, -2.0 + k * -2.0);
        S.scene.add(c);
      }
    }
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.045, 16, 128), S.mat.glow("amber", 2.4));
    ring.position.set(0, 2.0, -13.5);
    S.scene.add(ring);

    applyPose(S.camera, S.target, poseAt(0, true));

    return {
      update(t, on) {
        applyPose(S.camera, S.target, poseAt(t, on));
      },
      hud(t, on) {
        const p = poseAt(t, on);
        return {
          tag: on ? "望遠(FOV 14°・遠くから)" : "広角(FOV 46°・近くから)",
          lines: [`FOV ${fmt.deg(p.fov)} · DIST ${fmt.num(p.position.distanceTo(p.target), 1)}`,
            on ? "奥の柱が大きく詰まって見える" : "奥の柱は小さく遠い"],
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
