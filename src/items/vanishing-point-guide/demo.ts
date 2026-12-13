/* 消失点へ集まる線で奥行きを引く。比較の off は「ガイド線なし」、on は「消失点へ線を引く」。
   カメラは横へ ±0.35 揺れ、視差でも奥行きが読めるようにする。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { createVanishingGuides, swayX, VP, GUIDE_COUNT } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "vanishing-point-guide",
  still: 2.0,
  setup(S) {
    S.studio({ keyAzimuth: -40, keyElevation: 46, fogNear: 18, fogFar: 45, shadowExtent: 10, focus: new THREE.Vector3(0, 1, -4) });
    const scene = createVanishingGuides();
    S.scene.add(scene.group);
    S.camera.fov = 40;
    S.camera.position.set(0, 1.6, 6.6);
    S.target.set(0, 1.25, -5);
    return {
      update(t, on) {
        scene.update(t, on);
        S.camera.position.set(0 + swayX(t), 1.6, 6.6);
        S.target.set(0, 1.25, -5);
      },
      hud(_t, on) {
        return {
          tag: on ? "消失点へ線を引く" : "ガイド線なし",
          lines: [`消失点 x ${fmt.num(VP.x, 1)} · y ${fmt.num(VP.y, 1)} · z ${fmt.num(VP.z, 0)}`, `ガイド ${GUIDE_COUNT} 本 · 柱の間隔 2.20`],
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
