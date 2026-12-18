/* プラスチック — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/plastic-toy.glsl|.hlsl・houdini/plastic-toy/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "on では積み木とボールが鮮やかに光り、白いハイライトが表面を滑る。off では同じ形が灰色がかったつや消しになる。ハイライトが白いことと、影側でも色が残ることがプラスチックの証拠になる。",
  caution: "ハイライトに色を付けると金属に見える。プラスチックの鏡面反射はほぼ白で、拡散側に色がある。粗さを下げすぎるとガラスや鏡に寄るので、狭いが柔らかいハイライトにする。",
  tips: [
    "拡散は鮮やかに、ハイライトは白く。これが樹脂と金属の分かれ目",
    "クリアコートの照りは拡散とは別に、広く弱く足す",
    "影側に環境色を少し回すと、色あせて見えない",
    "成形品らしく角を丸めると、ハイライトが縁で光って形が読める",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "積み木とボールに色違いの ShaderMaterial を貼る。uOn=0 で粗さを上げて彩度を落とす。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "デモが実際に使うソース。拡散+白い鏡面+クリアコート照りの 3 層で樹脂の質感を作る。",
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
        "Grid(XY 面・2 × 2・33 × 33)を置く(部品の表面)",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで time・amount・on を出す",
        "Cd が樹脂の色、f@value がハイライトの強さになる",
      ],
      notes: "グリッドの各点でハイライトの強さを計算し、Cd に樹脂の色、value にハイライト量を書く。on=0 で照りが消える。",
      verified: true,
    },
  },
};
export default notes;
