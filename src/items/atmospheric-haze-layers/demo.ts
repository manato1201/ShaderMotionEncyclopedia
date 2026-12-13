/* 霞の層を重ねて奥行きを作る。比較の off は「霞の層なし」、on は「霞の層を 5 枚重ねる」。
   カメラは横へ ±0.35 揺れ、視差でも奥行きが読めるようにする。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { createHazeLayers, swayX, transmittance, LAYERS, LAYER_ALPHA, LAYER_STEP } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "atmospheric-haze-layers",
  still: 2.0,
  setup(S) {
    S.studio({ keyAzimuth: -40, keyElevation: 48, fogNear: 20, fogFar: 50, shadowExtent: 11, focus: new THREE.Vector3(0, 1, -5) });
    const scene = createHazeLayers();
    S.scene.add(scene.group);
    S.camera.fov = 38;
    S.camera.position.set(0, 1.8, 7.0);
    S.target.set(0, 1.1, -5);
    return {
      update(t, on) {
        scene.update(t, on);
        S.camera.position.set(0 + swayX(t), 1.8, 7.0);
        S.target.set(0, 1.1, -5);
      },
      hud(_t, on) {
        return {
          tag: on ? "霞の層を 5 枚重ねる" : "霞の層なし",
          lines: [`層 ${LAYERS} 枚 · α ${fmt.num(LAYER_ALPHA)} · 間隔 ${fmt.num(LAYER_STEP, 1)}`, `最奥の透過率 ${fmt.pct(transmittance(LAYERS))}`],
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
