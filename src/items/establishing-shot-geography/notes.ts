/* 全体像で空間の地図を渡す — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/establishing-shot-geography.glsl|.hlsl・houdini/establishing-shot-geography/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "全体の配置が分かった後に部分の位置を思い浮かべて見る。全体像がない場合の分かりにくさと比べる。",
  caution: "全体像が長すぎると本題が遅れる。空間の情報が不要な場面では省略できる。",
  tips: ["位置関係が分かる広さで撮る", "必要な情報だけを示す"],
  methods: {
    three: {
      lang: "ts",
      notes: "組み立てを時間 t と比較の on だけで決める。位相は t / 5 の小数部で、係数は整数周期(4)なのでループの頭と尻が一致する。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "格子の計算を位相で進める。freq 12・cycles 4・amp 0.42 がデモとそろう。",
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
