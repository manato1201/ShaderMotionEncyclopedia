/* 役割によるイージングの意味付け — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/easing-semantics-by-role.glsl|.hlsl・houdini/easing-semantics-by-role/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "入場・退場・移動で速度の付き方が区別できる条件を思い浮かべて見る。同じ役割では常に同じ曲線かも確認する。",
  caution: "曲線の種類を増やしすぎると意味の区別が学習できない。例外を作ると体系そのものが崩れる。",
  tips: ["役割は入場・退場・移動の三つ程度に絞る", "例外は理由を説明できる場合だけにする"],
  methods: {
    three: {
      lang: "ts",
      notes: "曲線の粒を時間 t と比較の on だけで決める。位相は t / 5 の小数部で、係数は整数周期(3)なのでループの頭と尻が一致する。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "渦巻きの計算を位相で進める。freq 9・cycles 3・amp 0.48 がデモとそろう。",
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
      notes: "グリッドの各点に渦巻きの値 value と色 Cd を書く。on を 0 にすると地の色だけになる。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
