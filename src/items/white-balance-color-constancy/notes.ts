/* ホワイトバランスと色の恒常性 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/white-balance-color-constancy.glsl|.hlsl・houdini/white-balance-color-constancy/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "電球や窓の色は変わるのに、白いシャツと紙の白さが保たれる点を見る。",
  caution: "複数の光源が混在すると一つの補正では全てを中立にできない。意図的な色味は表現として残すこともある。",
  tips: ["基準の白を決める", "混在光源では妥協点を探る"],
  methods: {
    three: {
      lang: "ts",
      notes: "GLSLタブのソースをそのまま板に貼り、平均色から光源色を推定するグレーワールド補正で白を白に戻す最小再現。近似の明記: 光源推定はグレーワールド仮説の最小形。デモ本体は demo.ts 側。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "板のuvだけを使う最小再現で、画面の平均色から光源色を推定し、チャンネルゲインで白を白に戻す。on=1が「照明が変わっても白いシャツと紙が白く記録される」、on=0が「光源の色がかぶる」。デモの実景そのものではなく、技法の芯の計算だけを取り出した版。近似の明記: 光源推定はグレーワールド仮説(平均色=灰色)の最小形。実際のカメラの推定はより複雑。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL版と同じ芯の計算(画面の平均色から光源色を推定し、チャンネルゲインで白を白に戻す)を、定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。板のuvの最小再現。近似の明記: 光源推定はグレーワールド仮説(平均色=灰色)の最小形。実際のカメラの推定はより複雑。dxcでコンパイル確認済み。",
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
      notes: "グリッドの各点を板のuvとみなす最小再現で、画面の平均色から光源色を推定し、チャンネルゲインで白を白に戻す。Cdに絵の色、value/effectにon/offの色の差の大きさを書く。on=0では「光源の色がかぶる」になる。近似の明記: 光源推定はグレーワールド仮説(平均色=灰色)の最小形。実際のカメラの推定はより複雑。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
