/* UV島の詰め込み配置(パッキング)。木箱と樽のテクスチャで、on は島を
   隙間なく詰めてどの面も鮮明で密度がそろう。off は空きの多い配置で
   正面がぼやけ側面が引き伸ばされる。後ろはアトラスそのもの。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { createPackedCrate, COVERAGE_ON, COVERAGE_OFF } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "uv-island-packing",
  still: 1.2,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.2, 0), floor: "plain" });
    const scene = createPackedCrate();
    S.scene.add(scene.group);
    S.camera.fov = 38;
    S.camera.position.set(2.6, 2.3, 5.2);
    S.target.set(0, 1.2, 0);
    return {
      update(t, on) {
        scene.update(t, on);
      },
      hud(_t, on) {
        const cov = on ? COVERAGE_ON : COVERAGE_OFF;
        return {
          tag: on ? "隙間を詰めた配置・全ての面が鮮明" : "空きの多い配置・ぼやけと伸び",
          lines: [
            `アトラスの使用率 ${fmt.pct(cov)} · 空き ${fmt.pct(1 - cov)}`,
            on ? "テクセル密度 全面そろう(1024px)" : "正面 64px 相当・側面は縦に 2.2 倍",
          ],
        };
      },
      select: [scene.group],
    };
  },
};
export default demo;
