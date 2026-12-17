/* 余白の量で均衡を取る — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/negative-space-balance.glsl|.hlsl・houdini/negative-space-balance/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "空白の面積が増えるほど主役の印象がどう変わるかを見る。空白の形が主役を取り囲む輪郭になる点にも注目する。",
  caution: "余白が多すぎると情報不足に見える。背景に強い模様があると空白として働きにくい。",
  tips: ["空白を形として設計する", "主役との面積比を決める"],
  methods: {
    three: {
      lang: "ts",
      notes: "板の模様を時間 t と比較の on だけで決める。位相は t / 6 の小数部で、係数は整数周期(3)なのでループの頭と尻が一致する。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "勾配の計算を位相で進める。freq 7・cycles 3・amp 0.3 がデモとそろう。",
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
