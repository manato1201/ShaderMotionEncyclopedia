/* ペデスタル(真上に上げ下げ)。比較の off は「クレーン(弧を描いて寄る)」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { applyPose, poseAt } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "pedestal-up-down",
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
    const mark = S.props.mark(0.62, "teal");
    mark.position.set(0, 0.003, 0);
    S.scene.add(fig, mark);
    const hero: THREE.Object3D = fig;
    const wall = S.props.block(9, 4.2, 0.2, S.mat.matte("graphite"));
    wall.position.set(0, 0, -3.4);
    S.scene.add(wall);
    for (let k = 0; k < 5; k++) {
      const line = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.035, 0.035),
        S.mat.glow(k === 2 ? "teal" : "stone", k === 2 ? 2.2 : 0.7));
      line.position.set(0, 0.6 + k * 0.8, -3.26);
      S.scene.add(line);
    }

    applyPose(S.camera, S.target, poseAt(0, true));

    return {
      update(t, on) {
        applyPose(S.camera, S.target, poseAt(t, on));
      },
      hud(t, on) {
        const p = poseAt(t, on);
        return {
          tag: on ? "ペデスタル(z 4.6 一定で上下)" : "クレーン(上がりながら寄る)",
          lines: [`高さ ${fmt.num(p.position.y)} · z ${fmt.num(p.position.z)}`,
            `DIST ${fmt.num(p.position.distanceTo(p.target))}`],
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
