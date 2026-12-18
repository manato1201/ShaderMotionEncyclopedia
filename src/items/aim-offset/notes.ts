/* エイムオフセット — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/aim-offset.glsl|.hlsl・houdini/aim-offset/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor:
    "脚は開いた構えのまま動かず、腰から上が左右・上下に回って銃口がドローンを追う。レーザーの線が標的に触れ続けるので、照準が合っていることが一目で分かる。",
  caution:
    "ヨーが大きすぎると腰がねじれて破綻するので、限界を超えたら下半身も回す。ピッチは銃の構えと頭の向きをそろえないと、見ている方向と撃つ方向がずれる。",
  tips: [
    "ヨーとピッチを別々のブレンド軸にすると調整しやすい",
    "頭は上半身より少し遅れて追わせると自然になる",
    "標的との角度誤差を数値で見せると照準の合否が分かる",
    "限界角を超えたら足を踏み替える処理を足す",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "デモは three.ts の aimPose(t) で標的位置と上半身のヨー・ピッチを求め、人物とドローンへ反映する。カメラは固定。絵は時間と比較の on/off だけで決まる。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "動きを頂点シェーダーで再現する例。デモでは使わないので、検証ハーネスの箱の列で時間を進めて絵が変わることを確かめる想定。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL 版と同じ計算を、定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置き、Orientation を XY Plane、Size を 8 × 4.5、Rows 45・Columns 80 にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで time・loop・amount・on を出し、time にキーを打つ",
        "Cd が色、effect が効果の強さ。on を 0 にすると比較の off の状態になる",
      ],
      notes: "グリッドの各点に Cd(色)と effect(効果の強さ)を書き、必要な項目では @P も動かす。時間の係数は整数周期なので loop 秒で頭と尻が一致する。",
      verified: true,
    },
  },
};
export default notes;
