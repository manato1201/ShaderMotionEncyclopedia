/* アスキーアート — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/ascii-art-filter.glsl|.hlsl・houdini/ascii-art-filter/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "湖と山の形が、明るい所ほど濃い文字(井桁や丸囲み)、暗い所ほど点や空白になって残る。色は元の絵の色のままなので、空は青い文字、夕日まわりは暖色の文字になる。",
  caution: "セルを細かくしすぎるとただのノイズになり、粗くしすぎると形が読めない。文字の濃さの段階は明るさに対して均等ではなく、暗部を持ち上げてから割り当てると中間調が残る。",
  tips: [
    "セルの明るさは中心 1 点ではなく、少しぼけた絵(ミップ)から取るとちらつきが減る",
    "文字は濃さの順に並べる。点→縦線→十字→井桁のように、インクの量が増える順にする",
    "背景を暗く落とすと文字が主役になる。元の色を残すか単色にするかで印象が大きく変わる",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "谷の絵を板に映し、GLSL タブのシェーダーを掛ける。文字の形はシェーダー内の線分距離で描くのでフォント画像は使わない。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "デモが実際に使っているソース。セルごとの明るさで 6 段階の文字形を選ぶ。uOn = 0 で元の絵。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL と同じ計算を全画面三角形で書いた。dxc(Linux 版)で vs_6_0 / ps_6_0 のコンパイルを確認した。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置く(Size 4 × 4・Rows 81・Columns 81)",
        "Attribute Wrangle(Points)を置き、このコードを貼る",
        "「スペアパラメータを作る」ボタンで amount・cells を出す",
        "effect が文字の段階(0..5)、Cd がセルの色",
      ],
      notes: "格子の点ごとにセルへ丸めた明るさと文字の段階(0..5)を effect に出す。hython 22.0.506 で build.py を実行して確認済み。",
      verified: true,
    },
  },
};
export default notes;
