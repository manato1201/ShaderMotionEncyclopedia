/* 広角の歪み(端が伸び、奥が遠ざかる)。比較の off は「標準レンズ(FOV 40°)」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { applyPose, poseAt } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "wide-angle-distortion",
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
    const mark = S.props.mark(0.62, "coral");
    mark.position.set(0, 0.003, 0);
    S.scene.add(fig, mark);
    const hero: THREE.Object3D = fig;
    for (const sx of [-1.65, 1.65]) {
      const c = S.props.column(3.6);
      c.position.set(sx, 0, 0.9);
      S.scene.add(c);
    }
    for (let k = 0; k < 3; k++) {
      for (const sx of [-2.3, 2.3]) {
        const c = S.props.column(3.4);
        c.position.set(sx, 0, -2.8 + k * -2.2);
        S.scene.add(c);
      }
    }
    const wall = S.props.block(10, 3.4, 0.2, S.mat.matte("graphite"));
    wall.position.set(0, 0, -7.6);
    const bar = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.04, 0.04), S.mat.glow("coral", 2.2));
    bar.position.set(0, 1.9, -7.46);
    S.scene.add(wall, bar);

    applyPose(S.camera, S.target, poseAt(0, true));

    return {
      update(t, on) {
        applyPose(S.camera, S.target, poseAt(t, on));
      },
      hud(t, on) {
        const p = poseAt(t, on);
        return {
          tag: on ? "広角(FOV 96°・近づく)" : "標準レンズ(FOV 40°)",
          lines: [`FOV ${fmt.deg(p.fov, 1)} · DIST ${fmt.num(p.position.distanceTo(p.target))}`,
            on ? "端の柱が横に伸びる" : "標準レンズの穏やかな遠近"],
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
