/* 熱した金属の温度色(黒体放射)。鍛冶場の炉で鉄の棒を熱して冷まし、
   温度だけで色と明るさが決まる様子を見る。熱い芯は白く、端は赤く暗い。
   off は温度と無関係な手付けグラデーションで、冷めても色が残る。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { createForge, forgeState } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "blackbody-temperature-emission",
  still: 1.7,
  setup(S) {
    S.studio({
      keyIntensity: 0.8, rim: 0.5, env: 0.12, floor: "plain",
      focus: new THREE.Vector3(0, 1.1, -0.2),
    });
    const forge = createForge();
    S.scene.add(forge.group);
    S.camera.fov = 36;
    S.camera.position.set(2.7, 2.1, 5.2);
    S.target.set(0, 1.15, -0.2);
    return {
      update(t, on) {
        forge.update(t, on);
      },
      hud(t, on) {
        const s = forgeState(t);
        return {
          tag: on ? "温度から色と明るさが決まる" : "手付けの色・冷めても残る",
          lines: [
            `中心温度 ${fmt.num(s.tempK, 0)} K · 色 ${s.hex}`,
            `放射の強さ ${(s.radiance * 100).toFixed(1)}%(T^4)`,
          ],
        };
      },
      select: [forge.group],
    };
  },
};
export default demo;
