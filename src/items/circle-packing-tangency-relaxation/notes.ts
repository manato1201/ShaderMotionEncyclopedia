/* 円充填の石畳（接する円で隙間を埋める） — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/circle-packing-tangency-relaxation.glsl|.hlsl・houdini/circle-packing-tangency-relaxation/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "石同士が接して隙間が小さいこと、off では重なって下地が見えることを見る。",
  caution: "半径の分布で見た目が決まる。大きい石だけだと隙間が残り、小さい石が多すぎると砂利に見える。",
  tips: ["重なった分だけ互いを押し返す緩和を繰り返す", "境界の外へ出た石は押し戻す"],
  methods: {
    three: {
      lang: "ts",
      notes: "丸石90個をランダム配置し、重なった分だけ押し合う緩和を240回繰り返して接する配置を求める。offは緩和前の配置、onは緩和後の配置。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "板のuvだけを使う最小再現で、円同士の中心距離と半径和の差(接合の隙間・重なり)を評価し、接する配置を示す。on=1が「円が重ならず接し合い隙間が埋まる」、on=0が「半径が一様に縮んで隙間が残る」。デモの実景そのものではなく、技法の芯の計算だけを取り出した版。近似の明記: 緩和の反復計算そのものではなく、配置済みの中心・半径について接合条件(中心距離=半径和)を評価する最小形。重なりは赤で示す。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL版と同じ芯の計算(円同士の中心距離と半径和の差(接合の隙間・重なり)を評価し、接する配置を示す)を、定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。板のuvの最小再現。近似の明記: 緩和の反復計算そのものではなく、配置済みの中心・半径について接合条件(中心距離=半径和)を評価する最小形。重なりは赤で示す。dxcでコンパイル確認済み。",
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
      notes: "グリッドの各点を板のuvとみなす最小再現で、円同士の中心距離と半径和の差(接合の隙間・重なり)を評価し、接する配置を示す。Cdに絵の色、value/effectにon/offの色の差の大きさを書く。on=0では「半径が一様に縮んで隙間が残る」になる。近似の明記: 緩和の反復計算そのものではなく、配置済みの中心・半径について接合条件(中心距離=半径和)を評価する最小形。重なりは赤で示す。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
