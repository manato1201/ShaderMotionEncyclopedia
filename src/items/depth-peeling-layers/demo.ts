/* 層を剥がして前後を見せる。比較の off は「重ねたまま」、on は「層を引き離す」。
   カメラは横へ ±0.35 揺れ、視差でも奥行きが読めるようにする。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { createDepthPeeling, swayX, gapAt, LAYERS, GAP_MIN, GAP_MAX } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "depth-peeling-layers",
  still: 3.6,
  setup(S) {
    S.studio({ keyAzimuth: -45, keyElevation: 52, fogNear: 16, fogFar: 42, shadowExtent: 9, focus: new THREE.Vector3(0, 1, -1) });
    const scene = createDepthPeeling();
    S.scene.add(scene.group);
    S.camera.fov = 38;
    S.camera.position.set(2.6, 2.2, 6.4);
    S.target.set(0, 1.2, -1.2);
    return {
      update(t, on) {
        scene.update(t, on);
        S.camera.position.set(2.6 + swayX(t), 2.2, 6.4);
        S.target.set(0, 1.2, -1.2);
      },
      hud(t, on) {
        return {
          tag: on ? "層を引き離す" : "重ねたまま",
          lines: [`層 ${LAYERS} 枚 · 間隔 ${fmt.num(gapAt(t, on))}`, `間隔 ${fmt.num(GAP_MIN)} → ${fmt.num(GAP_MAX)} · 横ずれ ±0.70`],
        };
      },
      select: [scene.group],
      backstage: {
        position: new THREE.Vector3(-8, 5.5, 7),
        target: new THREE.Vector3(0, 1, -3),
      },
    };
  },
};
export default demo;
