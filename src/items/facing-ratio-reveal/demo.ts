/* 正面から現れるディゾルブ。胸像が正対する面から順に現れる。
   比較の off は「全体が一様に薄く現れる」、on は「正面から輪郭へ現れる」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { LOOP, createFacingReveal } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "facing-ratio-reveal",
  still: 2.52,   // 左=実体、中央=輪郭が溶ける途中、右=正面だけが残る段階が並ぶ
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.5, 0), shadowExtent: 4 });
    const subject = createFacingReveal();
    S.scene.add(subject.group);

    S.camera.fov = 38;
    S.camera.position.set(0, 1.85, 5.6);
    S.target.set(0, 1.35, 0);

    return {
      update(t, on) {
        subject.update(t, on);
      },
      hud(t, on) {
        return {
          tag: on ? "正面から輪郭へ現れる" : "全体が一様に薄く現れる",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · 出現 ${fmt.pct(subject.state.progress)}`,
            on ? "|dot(N,V)| の大きい面が先" : "面の向きを見ない",
          ],
        };
      },
      select: [subject.group],
    };
  },
};
export default demo;
