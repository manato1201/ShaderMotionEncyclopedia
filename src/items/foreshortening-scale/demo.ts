/* 短縮(向きで見かけの長さが縮む)。比較の off は「横向きのまま」、on は「視線へ倒して短縮させる」。
   カメラは横へ ±0.35 揺れ、視差でも奥行きが読めるようにする。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { createForeshortening, swayX, angleAt, apparentLength, BEAM_LENGTH } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "foreshortening-scale",
  still: 3.4,
  setup(S) {
    S.studio({ keyAzimuth: -45, keyElevation: 52, fogNear: 16, fogFar: 40, shadowExtent: 8, focus: new THREE.Vector3(0, 1, 0) });
    const scene = createForeshortening();
    S.scene.add(scene.group);
    S.camera.fov = 38;
    S.camera.position.set(0.6, 1.9, 6.4);
    S.target.set(0, 1.05, -1);
    return {
      update(t, on) {
        scene.update(t, on);
        S.camera.position.set(0.6 + swayX(t), 1.9, 6.4);
        S.target.set(0, 1.05, -1);
      },
      hud(t, on) {
        return {
          tag: on ? "視線へ倒して短縮させる" : "横向きのまま",
          lines: [`角度 θ ${fmt.deg(angleAt(t, on), 0)} · 実寸 ${fmt.num(BEAM_LENGTH, 1)}`, `見かけ ${fmt.num(apparentLength(t, on))} = ${fmt.num(BEAM_LENGTH, 1)}·cosθ`],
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
