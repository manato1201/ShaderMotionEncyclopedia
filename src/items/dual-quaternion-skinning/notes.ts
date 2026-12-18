/* デュアルクォータニオンスキニング — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/dual-quaternion-skinning.glsl|.hlsl・houdini/dual-quaternion-skinning/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "ねじれが最大のとき、中間付近の断面の太さが保たれるかを見る。縞模様で回転量そのものも追う。",
  caution: "関節の内側で膨らみが出ることがあり、補正が要る場合がある。",
  tips: ["符号のそろえを誤ると補間が遠回りになる", "線形ブレンドより計算は重いが潰れが少ない"],
  methods: {
    three: {
      lang: "ts",
      notes: "ねじれ角と2ボーンの重みから断面の縮小率 sqrt(1-2w(1-w)(1-cosθ)) を求め、DQ(半径保持)とLBS(潰れ)を比べる最小再現。近似の明記: 頂点ごとのDQブレンドそのものではなく解析式で断面を示す。デモ本体は demo.ts 側。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "板のuvだけを使う最小再現で、2ボーンの重みブレンドで、回転として補間するDQと行列平均(LBS)の断面の潰れを比べる。on=1が「DQではねじっても断面の太さが保たれる」、on=0が「LBSでは関節部がキャンディ包みのように潰れる」。デモの実景そのものではなく、技法の芯の計算だけを取り出した版。近似の明記: 頂点ごとのDQブレンドそのものではなく、重み w とねじれ角からLBSの断面縮小率 sqrt(1-2w(1-w)(1-cosθ)) を解析的に求める最小形。DQ側は回転補間なので半径が保たれる。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL版と同じ芯の計算(2ボーンの重みブレンドで、回転として補間するDQと行列平均(LBS)の断面の潰れを比べる)を、定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。板のuvの最小再現。近似の明記: 頂点ごとのDQブレンドそのものではなく、重み w とねじれ角からLBSの断面縮小率 sqrt(1-2w(1-w)(1-cosθ)) を解析的に求める最小形。DQ側は回転補間なので半径が保たれる。dxcでコンパイル確認済み。",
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
      notes: "グリッドの各点を板のuvとみなす最小再現で、2ボーンの重みブレンドで、回転として補間するDQと行列平均(LBS)の断面の潰れを比べる。Cdに絵の色、value/effectにon/offの色の差の大きさを書く。on=0では「LBSでは関節部がキャンディ包みのように潰れる」になる。近似の明記: 頂点ごとのDQブレンドそのものではなく、重み w とねじれ角からLBSの断面縮小率 sqrt(1-2w(1-w)(1-cosθ)) を解析的に求める最小形。DQ側は回転補間なので半径が保たれる。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
