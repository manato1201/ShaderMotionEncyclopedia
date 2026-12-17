/* 迫る物の膨張率と到達までの時間 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/looming-tau-time-to-contact.glsl|.hlsl・houdini/looming-tau-time-to-contact/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "膨張が加速していく様子を見る。大きさが違っても膨張率が同じなら残り時間が同じ点も追う。",
  caution: "接近が正面からでない場合や、相手も加速する場合は単純な比では読めない。",
  tips: ["膨張率を時間の信号として使う", "正面以外の接近では補正が要る"],
  methods: {
    three: {
      lang: "ts",
      notes: "放射の開閉を時間 t と比較の on だけで決める。位相は t / 4 の小数部で、係数は整数周期(3)なのでループの頭と尻が一致する。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "同心円の計算を位相で進める。freq 5・cycles 3・amp 0.15 がデモとそろう。",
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
      notes: "グリッドの各点に同心円の値 value と色 Cd を書く。on を 0 にすると地の色だけになる。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
