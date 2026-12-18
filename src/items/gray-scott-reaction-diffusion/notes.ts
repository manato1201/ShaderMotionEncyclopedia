/* 反応拡散の斑点模様(グレイ・スコット) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/gray-scott-reaction-diffusion.glsl|.hlsl・houdini/gray-scott-reaction-diffusion/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "少数の種から斑点が分岐して伸び、迷路状の模様が布いっぱいを埋めていく様子を見る。模様の太さの尺度がほぼ一定に保たれる点も確認する。",
  caution: "パラメータの有効範囲が狭く、外れると模様が消えるか全面を覆う。計算は格子解像度に依存する。",
  tips: ["Fとkを少し変えるだけで斑点・縞・迷路に変わる", "動物の模様やサンゴの質感の元にできる"],
  methods: {
    three: {
      lang: "ts",
      notes: "96×96格子でグレイ・スコット系(F 0.037・k 0.060、GLSLタブと同じ値)を事前に計算し、24コマをテクスチャに焼いて吊るした布に貼る。初期の種は8か所で、多すぎると物質Aを食い尽くして模様が消える。onではコマを進め、offでは均一な色にする。ループの終わりは最初のコマへ溶かして戻す。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "Gray-Scottの更新式(拡散ラプラシアン+U V^2反応+供給F・除去k)の芯。実運用ではピンポンテクスチャでこの1ステップを繰り返し積分する。uvを入力に芯の計算を行い、色と変位へ反映する。uOn=0が比較のoff。",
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
