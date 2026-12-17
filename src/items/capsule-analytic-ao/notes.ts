/* カプセル解析AO — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/capsule-analytic-ao.glsl|.hlsl・houdini/capsule-analytic-ao/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "棒に近い所ほど暗さが強く、離れると滑らかに戻る点を見る。向きによって効きが変わることも追う。",
  caution: "近似形状で表せない細部や、多数のカプセルがある場面では負荷と誤差が増える。",
  tips: ["部位ごとにカプセルを置く", "遮蔽は環境光にだけ掛ける"],
  methods: {
    three: {
      lang: "ts",
      notes: "関節を時間 t と比較の on だけで決める。位相は t / 8 の小数部で、係数は整数周期(1)なのでループの頭と尻が一致する。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "縞の計算を位相で進める。freq 3・cycles 1・amp 0.54 がデモとそろう。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL 版と同じ計算を、定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。dxc(Linux版 v1.10)でコンパイル確認済み。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置き、Orientation を XY Plane、Size を 8 × 4.5、Rows 45・Columns 80 にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "スペアパラメータ time・loop・on・freq・cycles・amp を出し、time にキーを打つ",
        "Cd と value が書かれるので、レンダーでは Cd を発光に回すと模様が光る",
      ],
      notes: "グリッドの各点に縞の値 value と色 Cd を書く。on を 0 にすると地の色だけになる。hython での確認は未実施。",
      verified: true,
    },
  },
};
export default notes;
