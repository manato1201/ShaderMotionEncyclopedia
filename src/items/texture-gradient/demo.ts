/* きめの勾配。1.0m 升目の市松の板(24×40)を目の高さ 1.7 から奥へ見ると、
   遠い升目ほど画面上で細かく詰まる。比較の off は高さ 9 の真上から見て升目が一様に並ぶ。
   カメラは Z 7 → 3 へ 3 秒で進み、3 秒で戻る。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import {
  applyTextureGradient,
  CAMERA_Z_FROM,
  CAMERA_Z_TO,
  checkerBoard,
  CHECKER_COLS,
  CHECKER_ROWS,
  EYE_HEIGHT,
  makeCheckerTexture,
  textureGradientProgress,
  TOP_HEIGHT,
} from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "texture-gradient",
  still: 3,
  setup(S) {
    S.studio({
      keyAzimuth: -50,
      keyElevation: 42,
      floor: "plain",
      fogNear: 30,
      fogFar: 70,
      shadowExtent: 16,
      focus: new THREE.Vector3(0, 0, -8),
    });

    // 主役: 1.0m 升目の市松の板。中心を奥へずらし、手前 Z 10 から奥 Z -30 まで敷く
    const board = checkerBoard(S.track(makeCheckerTexture()));
    board.position.set(0, 0.01, -10);
    S.scene.add(board);

    // 奥行きの補助: 両側に等間隔で並ぶ柱
    for (let k = 0; k < 9; k++) {
      const z = 4 - k * 4;
      for (const x of [-3.2, 3.2]) {
        const c = S.props.column(3.4);
        c.position.set(x, 0, z);
        S.scene.add(c);
      }
    }

    S.target.copy(applyTextureGradient(S.camera, 0, true));

    return {
      update(t, on) {
        S.target.copy(
          applyTextureGradient(S.camera, textureGradientProgress(t), on),
        );
      },
      hud(t, on) {
        const z = THREE.MathUtils.lerp(
          CAMERA_Z_FROM,
          CAMERA_Z_TO,
          textureGradientProgress(t),
        );
        return {
          tag: on ? "遠いほど細かく詰まる" : "一様な模様(真上から)",
          lines: [
            `CAM Z ${fmt.num(z)} · 高さ ${fmt.num(on ? EYE_HEIGHT : TOP_HEIGHT, 1)}`,
            `升目 1.0m · 板 ${CHECKER_COLS}×${CHECKER_ROWS}`,
          ],
        };
      },
      backstage: {
        position: new THREE.Vector3(-14, 10, 10),
        target: new THREE.Vector3(0, 0, -10),
      },
    };
  },
};
export default demo;
