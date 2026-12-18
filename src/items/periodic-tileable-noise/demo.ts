/* 継ぎ目のないタイル模様(周期ノイズ)。石材の壁に同じ模様を 3×2 繰り返し、
   模様が横へ流れても境界が見えない。off は周期のない模様で、
   繰り返しの継ぎ目が線になって見える。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { createTiledWall, REPEAT_X, REPEAT_Y } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "periodic-tileable-noise",
  still: 1.3,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.5, 0), floor: "plain" });
    const wall = createTiledWall();
    S.scene.add(wall.group);
    S.camera.fov = 38;
    S.camera.position.set(1.8, 2.1, 5.6);
    S.target.set(0, 1.5, 0);
    return {
      update(t, on) {
        wall.update(t, on);
      },
      hud(_t, on) {
        return {
          tag: on ? "継ぎ目なく並ぶタイル" : "継ぎ目の見えるタイル",
          lines: [
            `繰り返し ${REPEAT_X} × ${REPEAT_Y} · 周期 4 格子`,
            `端同士の差 ${fmt.num(on ? wall.seamOn : wall.seamOff, 3)}`,
          ],
        };
      },
      select: [wall.group],
    };
  },
};
export default demo;
