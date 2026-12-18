/* 作例から形を補間する変形(RBF)。同じ骨格の腕の作例ポーズ3種(腕を上げた・
   肘を深く曲げた・腕を伸ばした)を重みで合成し、手前の大きな腕が作例にない
   中間のポーズ(肘の曲がりと力こぶの膨らみの中間)を取る。
   off は最も近い作例のポーズへそのまま跳ぶ。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { createRbfBlob, rbfWeights, EXAMPLES } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "rbf-example-based-deformation",
  still: 7.5,   // 「肘を深く曲げた」と「腕を伸ばした」がほぼ半々の重みで混ざる中間のポーズ
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, -0.3), floor: "plain" });
    const blob = createRbfBlob();
    S.scene.add(blob.group);
    S.camera.fov = 36;
    S.camera.position.set(0, 1.75, 6.2);
    S.target.set(0, 1.28, -0.2);
    return {
      update(t, on) {
        blob.update(t, on);
      },
      hud(t, on) {
        const w = rbfWeights(t, on);
        return {
          tag: on ? "作例の合成で中間のポーズを推定" : "最近の作例ポーズへ跳ぶだけ",
          lines: [
            EXAMPLES.map((e, i) => `${e.name} ${fmt.pct(w[i]!)}`).join(" · "),
            "重み = exp(-距離² / 2σ²) · σ 0.85",
          ],
        };
      },
      select: [blob.group],
    };
  },
};
export default demo;
