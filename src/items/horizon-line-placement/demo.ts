/* 地平線は目の高さに置く。比較の off は「目線の線なし」、on は「目の高さに線を引く」。
   カメラは横へ ±0.35 揺れ、視差でも奥行きが読めるようにする。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { createHorizonLine, swayX, eyeHeightAt, LINE_Z } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "horizon-line-placement",
  still: 2.0,
  setup(S) {
    S.studio({ keyAzimuth: -45, keyElevation: 50, fogNear: 16, fogFar: 42, shadowExtent: 9, focus: new THREE.Vector3(0, 1, -3) });
    const scene = createHorizonLine();
    S.scene.add(scene.group);
    S.camera.fov = 38;
    S.camera.position.set(0, 1.5, 6.4);
    S.target.set(0, 1.3, -4);
    return {
      update(t, on) {
        scene.update(t, on);
        S.camera.position.set(0 + swayX(t), eyeHeightAt(t), 6.4);
        S.target.set(0, 1.3, -4);
      },
      hud(t, on) {
        return {
          tag: on ? "目の高さに線を引く" : "目線の線なし",
          lines: [`目の高さ ${fmt.num(eyeHeightAt(t))} · 線 z ${LINE_Z}`, `柱の高さ 3.00 · 線より上 ${fmt.num(3 - eyeHeightAt(t))}`],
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
