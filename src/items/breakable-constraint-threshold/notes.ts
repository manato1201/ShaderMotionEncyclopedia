/* 壊れる拘束の閾値(レンガ壁の崩壊) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/breakable-constraint-threshold.glsl|.hlsl・houdini/breakable-constraint-threshold/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "最初に外れるのが衝撃点の周りで、崩壊が外へ広がること。閾値以下の端のレンガは残る。",
  caution: "一か所が切れると荷重が移り、連鎖的に壊れやすくなる。",
  tips: ["閾値は拘束ごとにばらつかせる", "切れた瞬間の反動に注意する"],
  methods: {
    three: {
      lang: "ts",
      notes: "レンガごとに応力を持たせ、閾値を超えたものだけ初速と重力で飛ばす。残るものは小さく震える。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "板のuvだけを使う最小再現で、衝撃点からの応力分布とレンガごとの閾値を比べ、超えた拘束だけを外して崩す。on=1が「応力が閾値を超えた所だけ崩れ、遠いレンガは壁に残る」、on=0が「閾値なしで壁全体が一様に崩れる」。デモの実景そのものではなく、技法の芯の計算だけを取り出した版。近似の明記: 剛体シミュレーションではなく、応力場と閾値比較で拘束が外れる判定だけを取り出し、落下は変位で表す最小形。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL版と同じ芯の計算(衝撃点からの応力分布とレンガごとの閾値を比べ、超えた拘束だけを外して崩す)を、定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。板のuvの最小再現。近似の明記: 剛体シミュレーションではなく、応力場と閾値比較で拘束が外れる判定だけを取り出し、落下は変位で表す最小形。dxcでコンパイル確認済み。",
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
      notes: "グリッドの各点を板のuvとみなす最小再現で、衝撃点からの応力分布とレンガごとの閾値を比べ、超えた拘束だけを外して崩す。Cdに絵の色、value/effectにon/offの色の差の大きさを書く。on=0では「閾値なしで壁全体が一様に崩れる」になる。近似の明記: 剛体シミュレーションではなく、応力場と閾値比較で拘束が外れる判定だけを取り出し、落下は変位で表す最小形。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
