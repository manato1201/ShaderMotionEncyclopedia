/* 沈み込んで跳ねる腱の反跳(ジャンプ) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/tendon-elastic-recoil.glsl|.hlsl・houdini/tendon-elastic-recoil/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "中央の選手が深く沈み込み、珊瑚色に光るアキレス腱が伸びている点と、左右の残像(構え→跳躍)で反跳の流れを見る。跳ぶ高さは右の目盛り柱で比べる。offでは沈み込みが浅く、残像の跳躍も低くなる。",
  caution: "蓄えられる量には腱の性質による限界がある。ゆっくりした動作では回収の効果は小さい。",
  tips: ["沈み込みと反跳を連続させる", "接地時間を短く保つ"],
  methods: {
    three: {
      lang: "ts",
      notes: "その場跳びの人形の腰の高さ・膝の曲げ・腕の振りを位相で駆動し、沈み込みの深さと跳躍高さを切り替える。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "板のuv上で深く沈み込んで腱に力を蓄え短い接地から高く跳ねる動きと、浅い沈み込みで低く跳ぶ動きを比べる最小再現。uOn=0が比較のoffで、デモの場面そのものではない。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL版と同じ計算を、定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置き、Orientation を XY Plane、Size を 8 × 4.5、Rows 45・Columns 80 にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "スペアパラメータ time・loop・on を出し、time にキーを打つ",
        "Cd に色、value に効果の強さが書かれる",
      ],
      notes: "グリッドの各点で深く沈み込んで腱に力を蓄え短い接地から高く跳ねる動きと、浅い沈み込みで低く跳ぶ動きを比べるCdとvalueに書く。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
