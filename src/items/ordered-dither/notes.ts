/* 網点・ディザ(Bayer 行列) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/ordered-dither.glsl|.hlsl・houdini/ordered-dither/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "枠に吊った板には、三脚のカメラが撮った回転台の絵が映る。on では白と黒の点だけなのに、花瓶の丸みや果物の明暗、布のひだが点の密度で分かる。中間の明るさの所に、格子状の規則正しい点の並びが見える。off は同じ絵の白黒の濃淡。",
  caution: "升目が画面の画素より細かいと、点が潰れて縞(モアレ)やちらつきになる。このデモは絵を 240 × 150 にして 2 画素ずつの升目で量子化し、拡大は最近傍にしている。仕上げの色収差を掛けると点の縁に色がにじむ。明るさは表示の明るさ(γ)で比べないと、全体が暗く寄る。",
  tips: [
    "しきい値は (B + 0.5) ÷ 16。B は 4×4 の表の値(0〜15)で、隣り合う升目ほど値が離れるように並んでいる",
    "明るさ k/16 の平らな面では、4×4 の升目の中の白がちょうど k 個になる(Houdini の確かめで 0〜16 の全部を確認)",
    "階調の数を 3 以上にすると、2 値の網点ではなく、段の間だけを点で埋めるポスタリゼーションになる",
    "画面全体に掛けるときは、同じシェーダーを全画面の板に当て、描画先の絵を渡すだけでよい",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "別のカメラの絵を 240 × 150 の描画先へ描き、その絵に GLSL タブのシェーダーを掛けた板を置く。板が描かれる直前(onBeforeRender)に描画先を描き直すので、比較の左右や舞台裏でも同じ時刻の絵になる。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "デモが実際に使っているソース。4×4 の表は GLSL ES 3.0 の定数の配列で持つ。uDitherOn = 0 で、量子化しない濃淡になる(比較の off)。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "dxc で vs_6_0 / ps_6_0 としてコンパイルを確認(警告もエラー扱い)。頂点シェーダーは SV_VertexID から全画面の三角形を作る。テクスチャは上が 0 なので、GLSL 版と同じ向きにするため v を反転して読む。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置く(Size 6.7 × 6.7・Rows 68・Columns 68。点 = 画素)",
        "Attribute Wrangle(Points)で、点に画素の番号 i@ix・i@iy と明るさ f@lum(0..1)を作る",
        "もう 1 つ Attribute Wrangle(Points)をつなぎ、このコードを貼る。「スペアパラメータを作る」ボタンで levels を出す",
        "f@dither と Cd に 0 か 1 が入る",
      ],
      notes: "hython(Houdini 22.0)で組んで cook し、明るさを 1/16 ずつ変えた帯で、4×4 の升目 289 個すべての白の点の数が 明るさ × 16 に一致し、0〜16 の 17 段がそろうことを確かめている(houdini/ordered-dither/build.py)。",
      verified: true,
    },
  },
};
export default notes;
