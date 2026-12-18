/* 色温度とホワイトバランス補正 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/planckian-white-balance.glsl|.hlsl・houdini/planckian-white-balance/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "電球が橙色に光る場面でも白いマグ・紙・ホワイトバランスカードが中立の白に戻るか。右奥の窓の昼光の青と電球色の対比、電球そのものの見た目の色は残る点も見る。off では白物全体が橙色に被る。",
  caution: "軌跡から離れた光源は色温度だけでは表せず、緑とマゼンタ方向のずれも必要になる。",
  tips: ["色温度と色被りの軸を分けて調整する", "光源が軌跡から離れる場合は実測を優先する"],
  methods: {
    three: {
      lang: "ts",
      notes: "色温度から光の色を求め、on では逆ゲインを掛けて白を中立へ戻す。色温度と色被りの軸は分けて扱う。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "板のuvだけを使う最小再現で、照明の色温度から光源色を求め、その逆数ゲインで白の基準を移して色被りを打ち消す。on=1が「照明が変わっても白いマグが白に戻る」、on=0が「光源の色がそのまま被る」。デモの実景そのものではなく、技法の芯の計算だけを取り出した版。近似の明記: 色温度から光源色への変換は経験的近似式。補正はチャンネルごとのゲイン(フォン・クリース型)の最小形。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL版と同じ芯の計算(照明の色温度から光源色を求め、その逆数ゲインで白の基準を移して色被りを打ち消す)を、定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。板のuvの最小再現。近似の明記: 色温度から光源色への変換は経験的近似式。補正はチャンネルごとのゲイン(フォン・クリース型)の最小形。dxcでコンパイル確認済み。",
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
      notes: "グリッドの各点を板のuvとみなす最小再現で、照明の色温度から光源色を求め、その逆数ゲインで白の基準を移して色被りを打ち消す。Cdに絵の色、value/effectにon/offの色の差の大きさを書く。on=0では「光源の色がそのまま被る」になる。近似の明記: 色温度から光源色への変換は経験的近似式。補正はチャンネルごとのゲイン(フォン・クリース型)の最小形。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
