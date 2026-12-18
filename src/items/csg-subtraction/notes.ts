/* 差集合で彫り込む(CSG) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/csg-subtraction.glsl|.hlsl・houdini/csg-subtraction/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "ドリルが進むにつれて横穴が貫通し、球が押し込まれると窪みの内壁が現れること。",
  caution: "距離場で引く場合は引く側が薄いと内壁の距離が不正確になりやすい。デモのボクセル近似では解像度より薄い部分は段差に潰れる。",
  tips: ["彫る道具の形も距離場で用意する", "内壁の法線が反転することを意識する"],
  methods: {
    three: {
      lang: "ts",
      notes: "塊を小さな立方体の集まりで表し、道具の内側に入ったものを取り除く。彫る順序で消える時刻を決める。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "箱・円筒・球の符号付き距離場を max(d, -tool) で合成する差集合をレイマーチングで描く。球の道具は時間で入り込み、窪みが彫れる。off は差集合を取らず道具の体積を色で示す。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL版と同じ計算を定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。dxcでコンパイル確認済み。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置き、Orientation を XY Plane、Size を 8 × 4.5、Rows 45・Columns 80 にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "スペアパラメータ time・loop・on・tool_radius を出し、time にキーを打つ (on は 1 が技法側、0 が比較側)",
        "Cd と value が書かれるので、レンダーでは Cd を発光に回すと結果が見える",
      ],
      notes: "グリッドの各点でGLSL版と同じ計算をし、value と Cd を書く。hython では cook まで通るが、値の確認(build.py の検査)が通っていない。",
      verified: false,
    },
  },
};
export default notes;
