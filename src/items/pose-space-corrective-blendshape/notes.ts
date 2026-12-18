/* 関節補正ブレンドシェイプ(肘と肩の膨らみ) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/pose-space-corrective-blendshape.glsl|.hlsl・houdini/pose-space-corrective-blendshape/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "上腕の太さを見る。赤い半透明ゴーストは補正が二重にかかった姿勢で、力こぶの輪郭が本体からはみ出す。offでは本体自体がその太さになり、onでは程よい膨らみで止まる。",
  caution: "関節ごとの補正を単純加算すると、重なる部位で膨らみすぎる。合計への上限が要る。",
  tips: ["補正の重みは関節角度の駆動量で決める", "同時適用時の上限を決めておくと破綻しない"],
  methods: {
    three: {
      lang: "ts",
      notes: "人物の上腕に力こぶの球を付け、肩と肘の駆動量で膨らませる。onでは合計に上限を設け、offでは単純加算で二重に膨らませる。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "板のuvだけを使う最小再現で、肩と肘の補正量の合計に上限を設け、膨らみすぎを防ぐ。on=1が「合計に上限があり自然な力こぶになる」、on=0が「単純加算で上腕が不自然に太くなる」。デモの実景そのものではなく、技法の芯の計算だけを取り出した版。近似の明記: 補正形状の頂点変位ではなく、重みの合計と上限 min(raw,1)×0.28 が膨らみ量を決める関係を腕の太さで示す最小形。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL版と同じ芯の計算(肩と肘の補正量の合計に上限を設け、膨らみすぎを防ぐ)を、定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。板のuvの最小再現。近似の明記: 補正形状の頂点変位ではなく、重みの合計と上限 min(raw,1)×0.28 が膨らみ量を決める関係を腕の太さで示す最小形。dxcでコンパイル確認済み。",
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
      notes: "グリッドの各点を板のuvとみなす最小再現で、肩と肘の補正量の合計に上限を設け、膨らみすぎを防ぐ。Cdに絵の色、value/effectにon/offの色の差の大きさを書く。on=0では「単純加算で上腕が不自然に太くなる」になる。近似の明記: 補正形状の頂点変位ではなく、重みの合計と上限 min(raw,1)×0.28 が膨らみ量を決める関係を腕の太さで示す最小形。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
