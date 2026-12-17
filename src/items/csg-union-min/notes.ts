/* 和集合は最小値 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/csg-union-min.glsl|.hlsl・houdini/csg-union-min/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "部品の重なりとして、境目に稜が残る想定で見る。等距離線が二つの形から引き継がれる点も確かめる。",
  caution: "内側では小さい方の距離が真の距離より小さめになる場合がある。外側では真の距離になるため、歩幅の前提は保たれる。",
  tips: ["材料の切り替えはどちらの距離が小さいかで決める", "稜を消したい場合は滑らかな和を使う"],
  methods: {
    three: {
      lang: "ts",
      notes: "組み立てを時間 t と比較の on だけで決める。位相は t / 10 の小数部で、係数は整数周期(1)なのでループの頭と尻が一致する。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "同心円の計算を位相で進める。freq 15・cycles 1・amp 0.36 がデモとそろう。",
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
