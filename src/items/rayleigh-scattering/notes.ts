/* 青空と夕日（レイリー散乱） — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/rayleigh-scattering.glsl|.hlsl・houdini/rayleigh-scattering/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "太陽が下がるにつれて空と雲と遠景のかすみが青から橙へ移るのを見る。散乱係数が波長の 4 乗に反比例することから、太陽光の透過率 exp(-beta × エアマス)で色を決める。off では白い太陽のまま沈み、色が変わらない。",
  caution: "塵や水蒸気が多いと散乱の法則が崩れて白っぽくなる(ミー散乱)。エアマスの近似は地平線近くで粗くなる。",
  tips: ["太陽の仰角から空の色を決める", "地平線近くほど色の変化を強くする", "遠景のかすみも同じ色で染める"],
  methods: {
    three: {
      lang: "ts",
      notes: "kit/clouds の空・雲・地形に、太陽の仰角から求めたレイリー散乱の透過率を掛けるかどうかを切り替える。off は昼の色に固定する。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "板のuvだけを使う最小再現で、散乱係数が波長の4乗に反比例することから、太陽高度で空と夕日の色を決める。on=1が「昼は青空、夕方は青を失って赤くなる」、on=0が「波長によらない一様な減衰で色が移らない」。デモの実景そのものではなく、技法の芯の計算だけを取り出した版。近似の明記: 大気の散乱積分ではなく、β∝1/λ^4 と透過率 exp(-β×エアマス) の関係だけを取り出す最小形。expのベクトル演算は成分ごと。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL版と同じ芯の計算(散乱係数が波長の4乗に反比例することから、太陽高度で空と夕日の色を決める)を、定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。板のuvの最小再現。近似の明記: 大気の散乱積分ではなく、β∝1/λ^4 と透過率 exp(-β×エアマス) の関係だけを取り出す最小形。expのベクトル演算は成分ごと。dxcでコンパイル確認済み。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置き、Orientation を XY Plane、Size を 8 × 4.5、Rows 45・Columns 80 にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで time・loop・on を出し、time にキーを打つ",
        "Cd がそのまま絵になる。レンダーでは発光(エミッション)に回すと板の絵として光る",
      ],
      notes: "グリッドの各点を板のuvとみなす最小再現で、散乱係数が波長の4乗に反比例することから、太陽高度で空と夕日の色を決める。Cdに絵の色、value/effectにon/offの色の差の大きさを書く。on=0では「波長によらない一様な減衰で色が移らない」になる。近似の明記: 大気の散乱積分ではなく、β∝1/λ^4 と透過率 exp(-β×エアマス) の関係だけを取り出す最小形。expのベクトル演算は成分ごと。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
