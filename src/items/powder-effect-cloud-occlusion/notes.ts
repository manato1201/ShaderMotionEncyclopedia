/* 雲の縁が暗くなるパウダー効果 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/powder-effect-cloud-occlusion.glsl|.hlsl・houdini/powder-effect-cloud-occlusion/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "太陽を背にした積雲で、薄い縁が暗く落ちて毛羽立ちの立体感が出る点と、中心部が前方散乱で明るい対比を見る。直接光に 1-exp(-0.35 密度) のパウダー項を掛ける。off では縁まで一様に明るく平らに見える。",
  caution: "経験的な近似であり、媒質や光の角度で最適な強さが変わる。多重散乱の近似と二重に効かせない注意が要る。",
  tips: ["密度の低い縁で効かせ、強さは媒質に合わせる", "多重散乱近似と重ね過ぎない"],
  methods: {
    three: {
      lang: "ts",
      notes: "kit/clouds の体積雲で、標本点の密度からパウダー項 1-exp(-0.35 密度) を作り、直接光に掛けるかどうかを切り替える。強さはラボで調整できる。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "光が入った直後で散乱して戻る光が少ないため縁が暗くなるパウダー効果の芯。光学的厚みtauの(1-exp(-tau))で縁の暗さを付ける。uvを入力に芯の計算を行い、色と変位へ反映する。uOn=0が比較のoff。",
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
