/* 因果の起点から広がる反応 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/causal-origin-emanation.glsl|.hlsl・houdini/causal-origin-emanation/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "反応の中心が操作点と一致するかを見る。広がりが対象の範囲を超えて主張しすぎていないかも確認する。",
  caution: "広がりが大きいと、影響範囲が実際より広いと誤解される。頻繁な操作では煩わしくなりやすい。",
  tips: ["広がりの範囲は影響範囲と対応させる", "繰り返し操作では控えめにする"],
  methods: {
    three: {
      lang: "ts",
      notes: "起点からの距離を伝播速度で割った遅延で格子の各要素を順に反応させる最小再現。offでは一斉に反応する。デモ本体は demo.ts 側。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "板のuvだけを使う最小再現で、起点からの距離を伝播速度で割った遅延で、各要素の反応開始をずらす。on=1が「触れた場所から近い順に反応が広がる」、on=0が「起点と無関係に全要素が一斉に反応する」。デモの実景そのものではなく、技法の芯の計算だけを取り出した版。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL版と同じ芯の計算(起点からの距離を伝播速度で割った遅延で、各要素の反応開始をずらす)を、定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。板のuvの最小再現。dxcでコンパイル確認済み。",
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
      notes: "グリッドの各点を板のuvとみなす最小再現で、起点からの距離を伝播速度で割った遅延で、各要素の反応開始をずらす。Cdに絵の色、value/effectにon/offの色の差の大きさを書く。on=0では「起点と無関係に全要素が一斉に反応する」になる。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
