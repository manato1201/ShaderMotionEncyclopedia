/* 影のずれで奥行きの面を読む。比較の off は「影なし」、on は「影をずらして落とす」。
   カメラは横へ ±0.35 揺れ、視差でも奥行きが読めるようにする。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { createShadowDepth, swayX, COUNT, SPACING, SHADOW_OFFSET } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "shadow-depth-cue",
  still: 2.0,
  setup(S) {
    S.studio({ keyAzimuth: -40, keyElevation: 55, fogNear: 16, fogFar: 42, shadowExtent: 10, focus: new THREE.Vector3(0, 0.5, -4) });
    const scene = createShadowDepth();
    S.scene.add(scene.group);
    S.camera.fov = 38;
    S.camera.position.set(0.8, 2.1, 6.6);
    S.target.set(0, 0.6, -4);
    return {
      update(t, on) {
        scene.update(t, on);
        S.camera.position.set(0.8 + swayX(t), 2.1, 6.6);
        S.target.set(0, 0.6, -4);
      },
      hud(_t, on) {
        return {
          tag: on ? "影をずらして落とす" : "影なし",
          lines: [`影のずれ x +${fmt.num(SHADOW_OFFSET.x)} · z +${fmt.num(SHADOW_OFFSET.y)}`, `球 ${COUNT} 個 · 間隔 ${fmt.num(SPACING, 1)} · 高さ 0.95`],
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
