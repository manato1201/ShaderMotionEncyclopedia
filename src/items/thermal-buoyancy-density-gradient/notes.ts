/* 熱気と煙の上昇（熱浮力の対流） — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/thermal-buoyancy-density-gradient.glsl|.hlsl・houdini/thermal-buoyancy-density-gradient/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "煙が炎の上で加速して上がり、左右に渦を巻きながら広がるのを見る。火の粉も一緒に舞い上がる。",
  caution: "浮力が強すぎると煙が柱のように硬くなる。冷めるにつれて上昇を弱める。",
  tips: ["温度場から密度差を見積もって力を加える", "上がるほど冷やして横へ広げる"],
  methods: {
    three: {
      lang: "ts",
      notes: "煙160個のスプライトと火の粉を、熱いうちは速く上がって冷めるにつれ横へ広がる軌道で動かす。温度場の計算はせず、上昇の見た目で浮力を表す。offは低く漂う。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "板のuvだけを使う最小再現で、温度差から浮力を作り、温まった空気ほど速く渦を巻いて立ち上らせる。on=1が「煙が渦を巻きながら立ち上る」、on=0が「浮力なしで煙が横へ流れるだけになる」。デモの実景そのものではなく、技法の芯の計算だけを取り出した版。近似の明記: 流体シミュレーションではなく、浮力 a∝温度差 で上昇速度が決まる関係を粒子の寿命と速度に写す最小形。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL版と同じ芯の計算(温度差から浮力を作り、温まった空気ほど速く渦を巻いて立ち上らせる)を、定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。板のuvの最小再現。近似の明記: 流体シミュレーションではなく、浮力 a∝温度差 で上昇速度が決まる関係を粒子の寿命と速度に写す最小形。dxcでコンパイル確認済み。",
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
      notes: "グリッドの各点を板のuvとみなす最小再現で、温度差から浮力を作り、温まった空気ほど速く渦を巻いて立ち上らせる。Cdに絵の色、value/effectにon/offの色の差の大きさを書く。on=0では「浮力なしで煙が横へ流れるだけになる」になる。近似の明記: 流体シミュレーションではなく、浮力 a∝温度差 で上昇速度が決まる関係を粒子の寿命と速度に写す最小形。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
