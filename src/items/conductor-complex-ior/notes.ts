/* 導体の複素屈折率と着色反射 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/conductor-complex-ior.glsl|.hlsl・houdini/conductor-complex-ior/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "ハイライトの色が下地ではなく反射そのものにつくのを見る。かすめ角では反射率が1に近づき、色が薄まることも確認する。",
  caution: "F0の色だけでは角度変化まで再現できない。正確には波長ごとのnとkが要る。",
  tips: ["反射色をF0に持たせる", "角度変化は近似と割り切る"],
  methods: {
    three: {
      lang: "ts",
      notes: "球の表面を時間 t と比較の on だけで決める。位相は t / 5 の小数部で、係数は整数周期(3)なのでループの頭と尻が一致する。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "勾配の計算を位相で進める。freq 9・cycles 3・amp 0.15 がデモとそろう。",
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
      notes: "グリッドの各点に勾配の値 value と色 Cd を書く。on を 0 にすると地の色だけになる。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
