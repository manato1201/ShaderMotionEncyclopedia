/* 半透明レイヤーの分解(深度ピーリング)。風景を描いたガラス板 5 枚の
   レイヤーアートを、奥行き方向へ引き離して各層の絵柄と前後順を見せる。
   off は重ねたままで、色が混ざって一枚の絵にしか見えない。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { createLayeredGlassArt, gapAt, openAt, LAYERS } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "depth-peeling-layers",
  still: 4.0,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.3, -0.6), floor: "plain", shadowExtent: 8 });
    const art = createLayeredGlassArt();
    S.scene.add(art.group);
    const stand = S.props.block(2.2, 0.42, 0.5, S.mat.matte("graphite"));
    stand.position.set(0, 0, -0.4);
    S.scene.add(stand);
    S.camera.fov = 36;
    S.camera.position.set(3.2, 2.3, 5.4);
    S.target.set(0, 1.3, -0.7);
    return {
      update(t, on) {
        art.update(t, on);
      },
      hud(t, on) {
        return {
          tag: on ? "層を引き離して前後を読む" : "重ねたまま・色が混ざる",
          lines: [
            `層 ${LAYERS} 枚 · 間隔 ${fmt.num(gapAt(t, on))} m`,
            `開き具合 ${fmt.pct(openAt(t, on))} · 全体の奥行き ${fmt.num(gapAt(t, on) * (LAYERS - 1))} m`,
          ],
        };
      },
      select: [art.group],
    };
  },
};
export default demo;
