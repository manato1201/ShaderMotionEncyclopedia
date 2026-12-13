/* 色温度で前後を分ける(暖色は手前)。比較の off は「全部同じ色温度」、on は「手前は暖色・奥は寒色」。
   カメラは横へ ±0.35 揺れ、視差でも奥行きが読めるようにする。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { createColorTemperature, swayX, kelvinAt, COUNT, SPACING } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "color-temperature-depth",
  still: 2.0,
  setup(S) {
    S.studio({ keyAzimuth: -40, keyElevation: 48, fogNear: 18, fogFar: 45, shadowExtent: 9, focus: new THREE.Vector3(0, 0.5, -4) });
    const scene = createColorTemperature();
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
          tag: on ? "手前は暖色・奥は寒色" : "全部同じ色温度",
          lines: [`色温度の目安 手前 ${fmt.num(kelvinAt(0, on), 0)}K · 奥 ${fmt.num(kelvinAt(COUNT - 1, on), 0)}K`, `間隔 ${SPACING} · 明度はそろえる`],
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
