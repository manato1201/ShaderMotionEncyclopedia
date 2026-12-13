/* バレルロール(視線の軸で一回転)。比較の off は「小さな傾きの往復(±10°)」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { applyPose, poseAt } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "barrel-roll-shot",
  still: 2.6,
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
    const wall = S.props.block(9, 3.4, 0.2, S.mat.matte("graphite"));
    wall.position.set(0, 0, -4.6);
    const bar = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.04, 0.04), S.mat.glow("teal", 2.2));
    bar.position.set(0, 1.62, -4.46);
    S.scene.add(wall, bar);
    for (let k = 0; k < 2; k++) {
      for (const sx of [-2.3, 2.3]) {
        const c = S.props.column(3.4);
        c.position.set(sx, 0, -2.6 + k * -2.2);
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
          tag: on ? "バレルロール(360° 回転)" : "小さな傾きの往復(±10°)",
          lines: [`ROLL ${fmt.deg(p.roll ?? 0)} · FOV 42°`,
            "位置と見る点は固定"],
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
