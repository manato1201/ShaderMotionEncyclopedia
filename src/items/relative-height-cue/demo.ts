/* 地面での高さ(遠い物ほど画面の上)。比較の off は「足元の印なし」、on は「足元と地平線を結ぶ」。
   カメラは横へ ±0.35 揺れ、視差でも奥行きが読めるようにする。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { createRelativeHeight, swayX, COUNT, SPACING, EYE_Y } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "relative-height-cue",
  still: 2.0,
  setup(S) {
    S.studio({ keyAzimuth: -40, keyElevation: 48, fogNear: 18, fogFar: 45, shadowExtent: 10, focus: new THREE.Vector3(0, 0.8, -4) });
    const scene = createRelativeHeight();
    S.scene.add(scene.group);
    S.camera.fov = 38;
    S.camera.position.set(0, 1.6, 6.6);
    S.target.set(0, 1.0, -4.5);
    return {
      update(t, on) {
        scene.update(t, on);
        S.camera.position.set(0 + swayX(t), 1.6, 6.6);
        S.target.set(0, 1.0, -4.5);
      },
      hud(_t, on) {
        return {
          tag: on ? "足元と地平線を結ぶ" : "足元の印なし",
          lines: [`人物 ${COUNT} 体 · 間隔 ${fmt.num(SPACING, 1)}`, `目の高さ ${fmt.num(EYE_Y, 1)} · 地平線 z −14`],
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
