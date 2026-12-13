/* 地面の格子で距離を刻む。比較の off は「無地の床」、on は「地面に格子を引く」。
   カメラは横へ ±0.35 揺れ、視差でも奥行きが読めるようにする。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { createGroundGrid, swayX, GRID_STEP, GRID_FAR } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "ground-plane-grid",
  still: 2.0,
  setup(S) {
    S.studio({ keyAzimuth: -40, keyElevation: 52, fogNear: 18, fogFar: 48, shadowExtent: 11, floor: "plain", focus: new THREE.Vector3(0, 0.4, -4) });
    const scene = createGroundGrid();
    S.scene.add(scene.group);
    S.camera.fov = 40;
    S.camera.position.set(0, 2.6, 7.0);
    S.target.set(0, 0.4, -4.5);
    return {
      update(t, on) {
        scene.update(t, on);
        S.camera.position.set(0 + swayX(t), 2.6, 7.0);
        S.target.set(0, 0.4, -4.5);
      },
      hud(_t, on) {
        return {
          tag: on ? "地面に格子を引く" : "無地の床",
          lines: [`格子の間隔 ${fmt.num(GRID_STEP, 1)} · 縦線 7 本 · 横線 9 本`, `奥行き z 2 → ${GRID_FAR}`],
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
