/* ぼけで焦点面からの距離を読む。比較の off は「全部くっきり」、on は「焦点面から離れるほどぼかす」。
   カメラは横へ ±0.35 揺れ、視差でも奥行きが読めるようにする。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { createBlurDepth, swayX, blurAt, focusIndexAt, COUNT, SPACING } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "blur-depth-cue",
  still: 2.0, // 焦点が中央(3 番目)に来て前後対称にぼける瞬間
  setup(S) {
    S.studio({ keyAzimuth: -40, keyElevation: 48, fogNear: 18, fogFar: 45, shadowExtent: 9, focus: new THREE.Vector3(0, 0.5, -4) });
    const scene = createBlurDepth();
    S.scene.add(scene.group);
    S.camera.fov = 38;
    S.camera.position.set(0, 1.7, 6.4);
    S.target.set(0, 0.55, -4.5);
    return {
      update(t, on) {
        scene.update(t, on);
        S.camera.position.set(0 + swayX(t), 1.7, 6.4);
        S.target.set(0, 0.55, -4.5);
      },
      hud(t, on) {
        return {
          tag: on ? "焦点面から離れるほどぼかす" : "全部くっきり",
          lines: [`焦点 ${fmt.num(focusIndexAt(t), 1)} 番目 · ぼけ 手前 ${fmt.num(blurAt(0, t, on))} · 奥 ${fmt.num(blurAt(COUNT - 1, t, on))}`, `ぼけ量 |i − 焦点| / 3 · 間隔 ${SPACING}`],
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
