/* ボロノイ破砕(石像が割れる) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/voronoi-3d-fracture-cells.glsl|.hlsl・houdini/voronoi-3d-fracture-cells/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "衝撃点に近い破片ほど速く飛び、頭が転がり落ちること。粉塵が衝撃の瞬間に広がる。",
  caution: "セル数が多いと切断面の計算と描画負荷が増える。",
  tips: ["種点の分布で破片の大きさの偏りを制御できる", "衝撃点近くに種点を集めると細かく砕ける"],
  methods: {
    three: {
      lang: "ts",
      notes: "格子状に並べた破片30個に衝撃点からの距離で初速と遅延を与え、重力で落として床で止める。ボロノイセルの切断そのものは行わない。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "板のuvだけを使う最小再現で、種点に最も近い領域で切り分けるボロノイセルを破片とし、衝撃で飛び散らせる。on=1が「セルごとに割れて破片が飛び散る」、on=0が「割れずに一体のままになる」。デモの実景そのものではなく、技法の芯の計算だけを取り出した版。近似の明記: 立体の切断ではなく、断面(2D)のボロノイセルで破片の切り分けを示す最小形。種点は事前に置いた例。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL版と同じ芯の計算(種点に最も近い領域で切り分けるボロノイセルを破片とし、衝撃で飛び散らせる)を、定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。板のuvの最小再現。近似の明記: 立体の切断ではなく、断面(2D)のボロノイセルで破片の切り分けを示す最小形。種点は事前に置いた例。dxcでコンパイル確認済み。",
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
      notes: "グリッドの各点を板のuvとみなす最小再現で、種点に最も近い領域で切り分けるボロノイセルを破片とし、衝撃で飛び散らせる。Cdに絵の色、value/effectにon/offの色の差の大きさを書く。on=0では「割れずに一体のままになる」になる。近似の明記: 立体の切断ではなく、断面(2D)のボロノイセルで破片の切り分けを示す最小形。種点は事前に置いた例。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
