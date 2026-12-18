/* 地形の適応テッセレーション（近い所・急な所だけ細かく） — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/adaptive-screen-space-tessellation.glsl|.hlsl・houdini/adaptive-screen-space-tessellation/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "手前の急斜面と稜線だけ網が細かく、奥の平らな所は粗いままなのを見る。off では稜線が角ばって崩れる。",
  caution: "分割の切り替えで頂点が跳ぶと形が泳いで見える。モーフや距離のヒステリシスでなだらかにする。",
  tips: ["画面上での辺の長さ（ピクセル）で割る量を決める", "法線の変化が大きい所を優先する"],
  methods: {
    three: {
      lang: "ts",
      notes: "高さで色分けした地形メッシュにワイヤーフレームを重ねる。onでは斜面と手前だけ3段分割で最大8倍細かくし、offでは一様な粗い格子にする。地形の高さ自体は on/off で変えない。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "板のuvだけを使う最小再現で、画面上の大きさと斜面の急さから分割段数を決め、近い所・急な所だけ格子を細かくする。on=1が「近い所・急な所だけ細かく割れる」、on=0が「全面が同じ粗さで稜線が角ばる」。デモの実景そのものではなく、技法の芯の計算だけを取り出した版。近似の明記: 実際のテッセレーション段ではなく、分割段数の決定式と、その密度のワイヤーフレーム表示による最小再現。log2は段数の量子化に使う。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL版と同じ芯の計算(画面上の大きさと斜面の急さから分割段数を決め、近い所・急な所だけ格子を細かくする)を、定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。板のuvの最小再現。近似の明記: 実際のテッセレーション段ではなく、分割段数の決定式と、その密度のワイヤーフレーム表示による最小再現。log2は段数の量子化に使う。dxcでコンパイル確認済み。",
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
      notes: "グリッドの各点を板のuvとみなす最小再現で、画面上の大きさと斜面の急さから分割段数を決め、近い所・急な所だけ格子を細かくする。Cdに絵の色、value/effectにon/offの色の差の大きさを書く。on=0では「全面が同じ粗さで稜線が角ばる」になる。近似の明記: 実際のテッセレーション段ではなく、分割段数の決定式と、その密度のワイヤーフレーム表示による最小再現。log2は段数の量子化に使う。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
