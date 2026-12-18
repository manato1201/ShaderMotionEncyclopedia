/* 角丸UI(SDF) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/ui-rounded-corners.glsl|.hlsl・houdini/ui-rounded-corners/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "パネルの四隅が丸く切り取られ、細い縁の線と柔らかい影が付く。半径を大きくするとカードらしく、小さくすると硬い印象になる。中の絵は角で欠けずに切り取られる。",
  caution: "SDF の単位は縦横比で歪むので、座標を縦横比で補正してから距離を測る。境目のぼかし幅は画素サイズに合わせないと、拡大時に縁がぼやける。",
  tips: [
    "角丸長方形の SDF は、中心からの距離から半径を引く形で書ける。内側が負、外側が正",
    "縁の線は SDF が 0 の近くの帯、影は SDF をぼかした値をずらして描く",
    "同じ SDF でボタン・カード・吹き出しの形が全部作れる。半径だけが違う",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "UIの絵は Canvas に描き(見出し・カード・グラフ・ボタン)、GLSL タブのシェーダーが SDF で形を切る。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "デモが実際に使っているソース。角丸長方形の SDF で切り取り、縁と影を付ける。uOn = 0 で直角。",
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
        "「スペアパラメータを作る」ボタンで amount・radius を出す",
        "effect が SDF(内側は負)、Cd が内側を明るくした色",
      ],
      notes: "格子の点ごとに角丸長方形の SDF を effect に出す。hython 22.0.506 で build.py を実行して確認済み。",
      verified: true,
    },
  },
};
export default notes;
