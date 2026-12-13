/* 伸びる影が足元を留める。比較の off は「影なし」、on は「伸びる影で留める」。
   カメラは横へ ±0.35 揺れ、視差でも奥行きが読めるようにする。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { createCastShadowAnchor, swayX, ballAt, SHADOW_OFFSET, SHADOW_STRETCH } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "cast-shadow-anchor",
  still: 2.0,
  setup(S) {
    S.studio({ keyAzimuth: -50, keyElevation: 55, fogNear: 16, fogFar: 42, shadowExtent: 9, focus: new THREE.Vector3(0, 0.6, 0) });
    const scene = createCastShadowAnchor();
    S.scene.add(scene.group);
    S.camera.fov = 38;
    S.camera.position.set(0.6, 2.0, 6.4);
    S.target.set(0, 0.7, -0.5);
    return {
      update(t, on) {
        scene.update(t, on);
        S.camera.position.set(0.6 + swayX(t), 2.0, 6.4);
        S.target.set(0, 0.7, -0.5);
      },
      hud(t, on) {
        return {
          tag: on ? "伸びる影で留める" : "影なし",
          lines: [`球 x ${fmt.num(ballAt(t).x)} · 高さ ${fmt.num(ballAt(t).y)}`, `影のずれ (+${fmt.num(SHADOW_OFFSET.x)}, ${fmt.num(SHADOW_OFFSET.y)}) · 伸び ×${fmt.num(SHADOW_STRETCH, 1)}`],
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
