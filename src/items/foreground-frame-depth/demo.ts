/* 前景の枠で奥行きを作る。比較の off は「前景の枠なし」、on は「手前に枠を置く」。
   カメラは横へ ±0.35 揺れ、視差でも奥行きが読めるようにする。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { createForegroundFrame, swayX, FRAME_Z, SUBJECT_Z } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "foreground-frame-depth",
  still: 1.0,
  setup(S) {
    S.studio({ keyAzimuth: -45, keyElevation: 50, fogNear: 16, fogFar: 42, shadowExtent: 10, focus: new THREE.Vector3(0, 1, -2) });
    const scene = createForegroundFrame();
    S.scene.add(scene.group);
    S.camera.fov = 40;
    S.camera.position.set(0, 1.7, 6.6);
    S.target.set(0, 1.1, -2.5);
    return {
      update(t, on) {
        scene.update(t, on);
        S.camera.position.set(0 + swayX(t), 1.7, 6.6);
        S.target.set(0, 1.1, -2.5);
      },
      hud(_t, on) {
        return {
          tag: on ? "手前に枠を置く" : "前景の枠なし",
          lines: [`枠 z ${fmt.num(FRAME_Z, 1)} · 主役 z ${fmt.num(SUBJECT_Z, 1)}`, `距離の差 ${fmt.num(FRAME_Z - SUBJECT_Z, 1)} · 柱 x ±1.55`],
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
