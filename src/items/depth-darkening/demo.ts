/* 遠いほど暗く落とす(明度で奥行き)。比較の off は「全部同じ明るさ」、on は「遠いほど暗くする」。
   カメラは横へ ±0.35 揺れ、視差でも奥行きが読めるようにする。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { createDepthDarkening, swayX, brightnessAt, COUNT, DARKEN, SPACING } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "depth-darkening",
  still: 2.0,
  setup(S) {
    S.studio({ keyAzimuth: -40, keyElevation: 48, fogNear: 16, fogFar: 40, shadowExtent: 9, focus: new THREE.Vector3(0, 0.5, -4) });
    const scene = createDepthDarkening();
    S.scene.add(scene.group);
    S.camera.fov = 38;
    S.camera.position.set(0, 1.7, 6.2);
    S.target.set(0, 0.55, -4.5);
    return {
      update(t, on) {
        scene.update(t, on);
        S.camera.position.set(0 + swayX(t), 1.7, 6.2);
        S.target.set(0, 0.55, -4.5);
      },
      hud(_t, on) {
        return {
          tag: on ? "遠いほど暗くする" : "全部同じ明るさ",
          lines: [`明度 手前 ×${fmt.num(brightnessAt(0, on))} · 奥 ×${fmt.num(brightnessAt(COUNT - 1, on))}`, `係数 1 − ${DARKEN}·(i/${COUNT - 1}) · 間隔 ${SPACING}`],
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
