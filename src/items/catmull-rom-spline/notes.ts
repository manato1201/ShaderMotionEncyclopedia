/* Catmull-Romスプライン(全点を通る自動接線) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/catmull-rom-spline.glsl|.hlsl・houdini/catmull-rom-spline/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "曲線が各門の中心から外れず、角で向きが跳ばない所を見る。点間隔が偏ると膨らみが変わる点も確認する。",
  caution: "急な方向転換では区間外へはみ出すことがある。端点には外側の点の扱いが要る。",
  tips: ["点間隔をそろえる", "はみ出しの範囲を確認する"],
  methods: {
    three: {
      lang: "ts",
      notes: "通過点をすべて通るCatmull-Rom曲線(THREE.CatmullRomCurve3)と折れ線を重ね、移動体がどちらを辿るか比べる最小再現。デモ本体は demo.ts 側。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "板のuvだけを使う最小再現で、通過点と前後の点から決まる接線でCatmull-Rom補間し、曲線までの距離で描く。on=1が「通過点をすべて通る滑らかな曲線になる」、on=0が「点を直線で結ぶ折れ線になる」。デモの実景そのものではなく、技法の芯の計算だけを取り出した版。近似の明記: 曲線までの距離は40点の標本で近似する。補間式そのものは一様Catmull-Romの標準形。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL版と同じ芯の計算(通過点と前後の点から決まる接線でCatmull-Rom補間し、曲線までの距離で描く)を、定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。板のuvの最小再現。近似の明記: 曲線までの距離は40点の標本で近似する。補間式そのものは一様Catmull-Romの標準形。dxcでコンパイル確認済み。",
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
      notes: "グリッドの各点を板のuvとみなす最小再現で、通過点と前後の点から決まる接線でCatmull-Rom補間し、曲線までの距離で描く。Cdに絵の色、value/effectにon/offの色の差の大きさを書く。on=0では「点を直線で結ぶ折れ線になる」になる。近似の明記: 曲線までの距離は40点の標本で近似する。補間式そのものは一様Catmull-Romの標準形。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
