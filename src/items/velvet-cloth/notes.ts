/* ベルベット — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/velvet-cloth.glsl|.hlsl・houdini/velvet-cloth/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor:
    "カーテンの折り目の縁が白っぽく光り、正面を向いた面は深い赤に沈む。見る角度が変わると光る場所が折り目に沿って移る。",
  caution:
    "通常の拡散反射だけだとフェルトに見える。法線と視線の角度で増えるシーン項を足し、正面は暗く保つ。",
  tips: [
    "シーン項は (1-dot(N,V))^3 で縁だけを起こす",
    "折り目の法線を正確に出すと光の移り方が自然になる",
    "毛羽の微細ノイズで光を散らし、均一な光沢を避ける",
    "色は深く暗く。明るくするとサテンに見える",
  ],
  methods: {
    three: {
      lang: "ts",
      notes:
        "ShaderMaterial に GLSL タブのソースをそのまま渡し、uTime と uOn(比較の on/off)を切り替える。光と霧の uniform はデモの舞台と共有している。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes:
        "デモが実際に使うソース。`//== vertex ==` と `//== fragment ==` の見出しで 2 段に分けて渡す。uOn=0 が比較の off。",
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
        "Geometry の中に Grid を置き、Orientation を XY Plane、Size を 8 × 4.5、Rows 90・Columns 160 にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで time・loop・on・intensity を出し、time にキーを打つ",
        "Cd と fx(効果の強さ)が書かれる。レンダーでは Cd を色・発光に回す",
      ],
      notes: "グリッドの各点に Cd(見た目の色)と fx(効果の強さ)を書く。on を 0 にすると比較の off の状態になる。",
      verified: true,
    },
  },
};
export default notes;
