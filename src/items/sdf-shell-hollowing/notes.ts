/* 殻化(中空化) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/sdf-shell-hollowing.glsl|.hlsl・houdini/sdf-shell-hollowing/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "部品の組み上がりとして、切り口で壁の厚みが一定な想定で見る。内側の空洞の形が外形に沿う点も確かめる。",
  caution: "壁の半分の厚みが形の細部や曲率半径より大きいと、内壁同士が交わって形が崩れる。",
  tips: ["壁の半分の厚みは最小の曲率半径より小さくする", "断面で厚みの均一さを確認する"],
  methods: {
    three: {
      lang: "ts",
      notes: "組み立てを時間 t と比較の on だけで決める。位相は t / 10 の小数部で、係数は整数周期(4)なのでループの頭と尻が一致する。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "同心円の計算を位相で進める。freq 4・cycles 4・amp 0.225 がデモとそろう。",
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
