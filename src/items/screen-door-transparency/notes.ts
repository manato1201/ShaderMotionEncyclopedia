/* ディザ半透明(スクリーンドア) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/screen-door-transparency.glsl|.hlsl・houdini/screen-door-transparency/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "人物が細かい網目状に透けて、後ろの静物と柱が見える。不透明度が下がるほど網の穴が増え、上がるとほぼ実体に戻る。近づいて見ると画素単位の市松模様になっている。",
  caution: "画素単位の模様なので、解像度が低いと粗く見え、拡大するとモアレになる。しきい値は画面の画素座標で決めるため、物が動いても模様は画面に張り付く(それが網戸の由来)。",
  tips: [
    "ベイヤー行列のしきい値と不透明度を比べ、負けたら discard する。深度は通常どおり書く",
    "半透明と違い描画順を気にしなくてよい。重なった半透明同士でも破綻しない",
    "不透明度を距離で変えると、カメラに近づいた壁や人物を自然に消せる",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "人物に GLSL タブの素材を当て、画素ごとの discard で透かす。後ろの静物と柱は通常の素材で置く。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "デモが実際に使っているソース。gl_FragCoord のベイヤーしきい値で discard する。uOn = 0 で不透明。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL と同じ計算を、SV_Position の画素座標で書いた。dxc(Linux 版)で vs_6_0 / ps_6_0 のコンパイルを確認した。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置く(Size 4 × 4・Rows 81・Columns 81)",
        "Attribute Wrangle(Points)を置き、このコードを貼る",
        "「スペアパラメータを作る」ボタンで amount・opacity を出す",
        "effect が描かれる点の割合の目安、Cd が人物の色",
      ],
      notes: "格子の点ごとにベイヤーしきい値と残る割合を effect に出す。hython 22.0.506 で build.py を実行して確認済み。",
      verified: true,
    },
  },
};
export default notes;
