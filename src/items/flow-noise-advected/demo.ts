/* 流れる模様(フローノイズ)。水盤の水面の模様が、スクロールではなく
   その場で渦を巻くように形を変えながら流れ続ける。
   off は時刻を止めた静止した模様。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { createFlowBasin, flowAngleDeg } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "flow-noise-advected",
  still: 1.8,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 0.9, 0), floor: "plain" });
    const basin = createFlowBasin();
    S.scene.add(basin.group);
    for (const x of [-3.0, 3.0]) {
      const c = S.props.column(2.8, 0.2);
      c.position.set(x, 0, -2.6);
      S.scene.add(c);
    }
    S.camera.fov = 36;
    S.camera.position.set(2.6, 3.1, 4.6);
    S.target.set(0, 0.85, 0);
    return {
      update(t, on) {
        basin.update(t, on);
      },
      hud(t, on) {
        return {
          tag: on ? "模様が渦を巻いて流れ続ける" : "静止した模様",
          lines: [
            `勾配の回転角 ${fmt.deg(flowAngleDeg(t, on))} / 360°`,
            "4 オクターブ · 1 ループで勾配が 1 回転",
          ],
        };
      },
      select: [basin.group],
    };
  },
};
export default demo;
