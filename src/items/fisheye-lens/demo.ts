/* 魚眼レンズ(180° 近い視野と丸い歪み)。比較の off は「標準レンズ(FOV 42°)」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { applyPose, poseAt } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "fisheye-lens",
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
      for (const sx of [-1.9, 1.9]) {
        const c = S.props.column(3.4);
        c.position.set(sx, 0, -2.2 + k * -1.8);
        S.scene.add(c);
      }
    }
    const wall = S.props.block(10, 3.4, 0.2, S.mat.matte("graphite"));
    wall.position.set(0, 0, -7.5);
    const bar = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.04, 0.04), S.mat.glow("violet", 2.2));
    bar.position.set(0, 1.9, -7.36);
    S.scene.add(wall, bar);

    applyPose(S.camera, S.target, poseAt(0, true));

    return {
      update(t, on) {
        applyPose(S.camera, S.target, poseAt(t, on));
      },
      hud(t, on) {
        const p = poseAt(t, on);
        return {
          tag: on ? "魚眼に近い広角(FOV 112°)" : "標準レンズ(FOV 42°)",
          lines: [`FOV ${fmt.deg(p.fov, 1)} · DIST ${fmt.num(p.position.distanceTo(p.target))}`,
            on ? "端の柱が引き伸ばされる" : "標準レンズの素直な遠近"],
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
