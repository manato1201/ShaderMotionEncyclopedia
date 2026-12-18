/* 半透明レイヤーの分解(深度ピーリング) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/depth-peeling-layers.glsl|.hlsl・houdini/depth-peeling-layers/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "重ねたときは一枚の風景に見え、引き離すと空・山・木・鳥居が別々の層だと分かる様子を見る。",
  caution: "デモは層を引き離す分解図で、深度ピーリングの描画(層ごとの深度比較)自体は行わない。引き離しすぎると層同士の対応が分からなくなる。",
  tips: [
    "剥がす量は層の番号に比例させると、等間隔の階段になる",
    "各層の色を変えると、重なったときの混色と剥がしたときの単色が比べられる",
    "UI の重なり説明では、剥がした状態を止めて読ませる",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "5 枚のガラス板と絵柄を奥行き方向へ間隔を広げて引き離す。開き具合は余弦の往復でループが一致する。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "前回抜いた深度より奥で最も手前の層を1枚ずつ剥がし、前から後ろへ透過率を更新しながら合成する深度ピーリングの芯。offは提出順のまま合成して前後が崩れる。uvを入力に芯の計算を行い、色と変位へ反映する。uOn=0が比較のoff。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL版と同じ芯の計算を、定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。dxcでコンパイル確認済み。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置き、Orientation を XY Plane、Size を 4 × 2.25、Rows 45・Columns 80 にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "スペアパラメータ time・loop・on・amount を出し、time にキーを打つ",
        "Cd が色、value が芯の量になる。on を 0 にすると比較の off になる",
      ],
      notes: "グリッドの各点をuvとして同じ芯の計算を評価し、Cdに色、valueに芯の量、変位を点位置へ書く。on=0が比較のoff。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
