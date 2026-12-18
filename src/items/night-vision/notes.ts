/* 暗視(ナイトビジョン) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/night-vision.glsl|.hlsl・houdini/night-vision/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "夜の街が緑一色に明るく浮かび、窓や月は白緑に飛んでにじむ。視野は円形で縁が暗く落ち、全体に細かい粒がちらつく。",
  caution: "増幅を上げすぎると明るい所が全部白く飛んで形が消える。ノイズはコマ番号から作ると、同じ時刻は同じ絵になり録画でも崩れない。",
  tips: [
    "明るさは 1-exp(-明るさ×gain) で持ち上げてから緑に割り当てる。暗部が浮き、明部は飛ぶのが増幅管らしい",
    "にじみはぼけた絵(粗いミップ)を足す。明るい所の周りだけが光る",
    "円形の視野と周辺減光で管を覗いている感じが出る。四角い画面のまま緑にすると色替えに見える",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "夜の街の絵を板に映し、GLSL タブのシェーダーを掛ける。管の縁は板の枠で見せる。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "デモが実際に使っているソース。増幅・緑化・円形視野・ノイズ・にじみ。uOn = 0 で元の夜景。",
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
        "「スペアパラメータを作る」ボタンで amount・gain を出す",
        "effect が増幅後の明るさ、Cd が緑の表示色",
      ],
      notes: "格子の点ごとに増幅した明るさを effect に、緑の表示色を Cd に出す。hython 22.0.506 で build.py を実行して確認済み。",
      verified: true,
    },
  },
};
export default notes;
