/* オニオンスキン(前後コマの重ね表示) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/onion-skinning-preview.glsl|.hlsl・houdini/onion-skinning-preview/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "前後の姿勢の間隔が均等かどうかを見る。軌跡が滑らかにつながる点も確認する。",
  caution: "重ねる枚数が多いと画面が読みにくくなる。色分けしないと前後の区別がつかない。",
  tips: ["前後で色を分ける", "重ねる枚数を絞る"],
  methods: {
    three: {
      lang: "ts",
      notes: "現在コマの前後±7コマ(24fps)を薄く重ねるオニオンスキンの最小再現。過去は青・未来は赤、現在は不透明。デモ本体は demo.ts 側。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "板のuvだけを使う最小再現で、現在コマの前後±7コマを薄く重ね、動きの間隔を確認できるようにする。on=1が「前後のコマが薄く重なって動きのつながりが見える」、on=0が「現在コマだけが表示される」。デモの実景そのものではなく、技法の芯の計算だけを取り出した版。近似の明記: 作画は模式図。芯は前後コマの位相をずらして不透明度を落として重ねること。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL版と同じ芯の計算(現在コマの前後±7コマを薄く重ね、動きの間隔を確認できるようにする)を、定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。板のuvの最小再現。近似の明記: 作画は模式図。芯は前後コマの位相をずらして不透明度を落として重ねること。dxcでコンパイル確認済み。",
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
      notes: "グリッドの各点を板のuvとみなす最小再現で、現在コマの前後±7コマを薄く重ね、動きの間隔を確認できるようにする。Cdに絵の色、value/effectにon/offの色の差の大きさを書く。on=0では「現在コマだけが表示される」になる。近似の明記: 作画は模式図。芯は前後コマの位相をずらして不透明度を落として重ねること。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
