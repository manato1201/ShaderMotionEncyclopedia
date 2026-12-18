/* インパルス法(運動量の直接修正) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/impulse-momentum-solver.glsl|.hlsl・houdini/impulse-momentum-solver/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "衝突の前後で球の速度が入れ替わり、運動量が保たれる点を見る。残像が接近と反発の軌跡を示す。めり込みの有無も比べる。",
  caution: "複数接触が絡むと一回の修正では釣り合いが取れない。",
  tips: ["反復解法と組み合わせて使う", "質量の逆数で修正量を配分する"],
  methods: {
    three: {
      lang: "ts",
      notes: "接触の瞬間にインパルス j=-(1+e)(v1-v2)/2 で速度だけを書き換える等質量2球衝突の最小再現。offではめり込みながら押し合う。デモ本体は demo.ts 側。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "板のuvだけを使う最小再現で、接触の瞬間に法線方向の相対速度からインパルスを求め、速度だけを書き換える。on=1が「当たった瞬間に速度が入れ替わりめり込まない」、on=0が「めり込みながら押し合う解き方になる」。デモの実景そのものではなく、技法の芯の計算だけを取り出した版。近似の明記: 等質量2球の1次元衝突に限る最小形。インパルス j=-(1+e)(v1-v2)/2 で速度を更新する式はそのまま使う。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL版と同じ芯の計算(接触の瞬間に法線方向の相対速度からインパルスを求め、速度だけを書き換える)を、定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。板のuvの最小再現。近似の明記: 等質量2球の1次元衝突に限る最小形。インパルス j=-(1+e)(v1-v2)/2 で速度を更新する式はそのまま使う。dxcでコンパイル確認済み。",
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
      notes: "グリッドの各点を板のuvとみなす最小再現で、接触の瞬間に法線方向の相対速度からインパルスを求め、速度だけを書き換える。Cdに絵の色、value/effectにon/offの色の差の大きさを書く。on=0では「めり込みながら押し合う解き方になる」になる。近似の明記: 等質量2球の1次元衝突に限る最小形。インパルス j=-(1+e)(v1-v2)/2 で速度を更新する式はそのまま使う。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
