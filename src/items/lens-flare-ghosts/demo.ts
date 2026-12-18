/* レンズフレアのゴースト像列。夕日の太陽が動くと、光源と画面中心を結ぶ
   直線上に絞り形の小さな像が列をなして連動する。
   off は太陽だけが見える素の絵。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { createSunsetFlare, flareState } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "lens-flare-ghosts",
  still: 1.1,
  setup(S) {
    S.studio({
      keyIntensity: 0.5, rim: 0.3, env: 0.05, floor: "none",
      fogNear: 14, fogFar: 40, focus: new THREE.Vector3(0, 1.7, -3),
    });
    const scene = createSunsetFlare();
    S.scene.add(scene.group);
    S.camera.fov = 40;
    S.camera.position.set(0, 1.8, 5.4);
    S.target.set(0, 1.7, -3);
    return {
      update(t, on) {
        scene.update(t, on);
      },
      hud(t, on) {
        const s = flareState(t, on);
        return {
          tag: on ? "直線上にゴースト像の列" : "太陽だけが見える",
          lines: [
            `太陽の位置 x ${fmt.num(s.sunX)} · y ${fmt.num(s.sunY)}`,
            `ゴースト像 ${s.ghosts} 個 · 中心を通る直線上`,
          ],
        };
      },
      select: [scene.group],
    };
  },
};
export default demo;
