/* 垂れる布の曲げ拘束 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/cloth-bending-vs-stretch-constraints.glsl|.hlsl・houdini/cloth-bending-vs-stretch-constraints/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "折れ目が正弦のなめらかな波か、三角波の鋭い折れ目か。裾の持ち上がり方の違いを見る。",
  caution: "曲げを強くしすぎると布が板のように硬くなり、せん断への抵抗は別途必要になる場合がある。",
  tips: ["伸縮と曲げの硬さを別々に調整する", "素材ごとに比率を変える"],
  methods: {
    three: {
      lang: "ts",
      notes: "カーテンの頂点を直接変形する。on は正弦の縦波、off は三角波の鋭い折れ目と裾の不揃いな持ち上がりで曲げ拘束なしを表す。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "板のuvだけを使う最小再現で、曲げ拘束が折れ目の曲率を抑える様子を、襞の波長と振幅・陰影の滑らかさで表す。on=1が「曲げ拘束で折れ目がなめらかになり自然に垂れる」、on=0が「曲げ拘束なしで鋭い折れ目が立つ」。デモの実景そのものではなく、技法の芯の計算だけを取り出した版。近似の明記: 布シミュレーションの拘束解法ではなく、曲げ拘束の有無で変わる襞の波長・振幅・曲率の見た目を解析的に表す最小形。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL版と同じ芯の計算(曲げ拘束が折れ目の曲率を抑える様子を、襞の波長と振幅・陰影の滑らかさで表す)を、定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。板のuvの最小再現。近似の明記: 布シミュレーションの拘束解法ではなく、曲げ拘束の有無で変わる襞の波長・振幅・曲率の見た目を解析的に表す最小形。dxcでコンパイル確認済み。",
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
      notes: "グリッドの各点を板のuvとみなす最小再現で、曲げ拘束が折れ目の曲率を抑える様子を、襞の波長と振幅・陰影の滑らかさで表す。Cdに絵の色、value/effectにon/offの色の差の大きさを書く。on=0では「曲げ拘束なしで鋭い折れ目が立つ」になる。近似の明記: 布シミュレーションの拘束解法ではなく、曲げ拘束の有無で変わる襞の波長・振幅・曲率の見た目を解析的に表す最小形。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
