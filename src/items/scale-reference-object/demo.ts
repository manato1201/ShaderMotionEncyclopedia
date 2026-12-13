/* 既知の大きさの物を添える。比較の off は「物差しなし」、on は「人物を物差しに置く」。
   カメラは横へ ±0.35 揺れ、視差でも奥行きが読めるようにする。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { createScaleReference, swayX, FIGURE_HEIGHT, DOOR_HEIGHT } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "scale-reference-object",
  still: 2.0,
  setup(S) {
    S.studio({ keyAzimuth: -45, keyElevation: 50, fogNear: 16, fogFar: 42, shadowExtent: 10, focus: new THREE.Vector3(0, 1.2, -2) });
    const scene = createScaleReference();
    S.scene.add(scene.group);
    S.camera.fov = 38;
    S.camera.position.set(0.7, 1.9, 6.8);
    S.target.set(0, 1.4, -2.5);
    return {
      update(t, on) {
        scene.update(t, on);
        S.camera.position.set(0.7 + swayX(t), 1.9, 6.8);
        S.target.set(0, 1.4, -2.5);
      },
      hud(_t, on) {
        return {
          tag: on ? "人物を物差しに置く" : "物差しなし",
          lines: [`人物 ${fmt.num(FIGURE_HEIGHT, 1)} · 扉 ${fmt.num(DOOR_HEIGHT, 1)}`, `比 ${fmt.num(DOOR_HEIGHT / FIGURE_HEIGHT, 1)} 倍 · 同じ奥行き z −2.5`],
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
