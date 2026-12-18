/* 作例から形を補間する変形(RBF) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/rbf-example-based-deformation.glsl|.hlsl・houdini/rbf-example-based-deformation/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "左の「肘を深く曲げた」腕(力こぶ最大)と右の「腕を伸ばした」腕(まっすぐで細い)の間に、手前の大きな腕が両者の中間の肘の曲がりと力こぶの膨らみで立つ。奥中央は「腕を上げた」作例。作例の袖色と足元の輪の濃さ・大きさが重みに対応し、合成腕の袖色も重みで混ざる。代表コマでは左右の作例がほぼ半々に混ざる。",
  caution: "作例の範囲外のポーズでは外挿が暴れやすい。",
  tips: ["作例を増やすほど再現範囲が広がる", "筋肉や布の二次変形の近似に使われる"],
  methods: {
    three: {
      lang: "ts",
      notes: "ドライバ点と作例位置の距離から exp(-距離²/2σ²) の重みを作り、肩・肘の角度と力こぶの膨らみ、袖色を合成する。off は最近傍の作例ポーズのみ。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "板のuvだけを使う最小再現で、作例ポーズとの距離から放射基底関数の重みを求め、正規化して形状を合成する。on=1が「作例にない中間の形が滑らかに推定される」、on=0が「最も近い作例へ形が跳ぶ」。デモの実景そのものではなく、技法の芯の計算だけを取り出した版。近似の明記: 作例形状は中心と半径と色だけに模式化する。重み exp(-(d/σ)^2) の正規化合成はそのまま実装する。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL版と同じ芯の計算(作例ポーズとの距離から放射基底関数の重みを求め、正規化して形状を合成する)を、定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。板のuvの最小再現。近似の明記: 作例形状は中心と半径と色だけに模式化する。重み exp(-(d/σ)^2) の正規化合成はそのまま実装する。dxcでコンパイル確認済み。",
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
      notes: "グリッドの各点を板のuvとみなす最小再現で、作例ポーズとの距離から放射基底関数の重みを求め、正規化して形状を合成する。Cdに絵の色、value/effectにon/offの色の差の大きさを書く。on=0では「最も近い作例へ形が跳ぶ」になる。近似の明記: 作例形状は中心と半径と色だけに模式化する。重み exp(-(d/σ)^2) の正規化合成はそのまま実装する。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
