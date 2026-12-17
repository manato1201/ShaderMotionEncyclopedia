/* 二次元モチーフの繰り返し(剰余による複製) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/domain-repetition-modulo.glsl|.hlsl・houdini/domain-repetition-modulo/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "図柄がマスからはみ出す場合に、隣の複製とつながるか重なるかを見る。マス番号で個体差を付けられる点も確認する。",
  caution: "図柄がマスからはみ出すと、隣の複製との重なりを別途処理する必要がある。",
  tips: ["マス番号のハッシュで回転や色を変えられる", "二次元の模様では継ぎ目の連続性が要になる"],
  methods: {
    three: {
      lang: "ts",
      notes: "組み立てを時間 t と比較の on だけで決める。位相は t / 4 の小数部で、係数は整数周期(1)なのでループの頭と尻が一致する。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "格子の計算を位相で進める。freq 7・cycles 1・amp 0.33 がデモとそろう。",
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
      notes: "グリッドの各点に格子の値 value と色 Cd を書く。on を 0 にすると地の色だけになる。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
