/* 溶け合うメタボール(滑らかな和 smin) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/smooth-min-union.glsl|.hlsl・houdini/smooth-min-union/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "触れる前に橋が現れる様子。膨らみの大きさが k で変わる点も見る。",
  caution: "膨らみは体積を増やすため、意図しない太りや距離の過小評価が起きる。",
  tips: ["係数は形の大きさに対して決める", "材料の混ざりも同じ補間係数で決める"],
  methods: {
    three: {
      lang: "ts",
      notes: "2 球と雫の距離場を smin で合成しレイマーチングで描く。off は通常の min で稜が残る。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "板のuvだけを使う最小再現で、距離場の和を多項式sminで滑らかにし、接続部に橋の膨らみを作る。on=1が「触れる前から橋が架かり溶け合う」、on=0が「鋭い継ぎ目で合体する」。デモの実景そのものではなく、技法の芯の計算だけを取り出した版。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL版と同じ芯の計算(距離場の和を多項式sminで滑らかにし、接続部に橋の膨らみを作る)を、定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。板のuvの最小再現。dxcでコンパイル確認済み。",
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
      notes: "グリッドの各点を板のuvとみなす最小再現で、距離場の和を多項式sminで滑らかにし、接続部に橋の膨らみを作る。Cdに絵の色、value/effectにon/offの色の差の大きさを書く。on=0では「鋭い継ぎ目で合体する」になる。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
