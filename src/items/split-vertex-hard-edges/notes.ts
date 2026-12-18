/* 鋭い稜線の陰影（硬いエッジ） — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/split-vertex-hard-edges.glsl|.hlsl・houdini/split-vertex-hard-edges/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "面ごとに明るさが一定で、稜線で急に切り替わるか、面の中で滑らかに移るかを見る。",
  caution: "全部を硬くすると低ポリゴンに見える。稜線の角度で分けるかどうか決める（スムージング角）。",
  tips: ["角度のしきい値で法線を分ける", "面取りを入れると稜線にハイライトが乗る"],
  methods: {
    three: {
      lang: "ts",
      notes: "半径 1.05m の八面体の宝石で、on は面ごとに頂点を分けて法線を面の向きにし、off は頂点を共有して滑らかにする。面取りした機械部品も並べる。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "八面体をレイマーチングし、on は面ごとの法線で陰影を切り替え、off は位置方向の滑らかな法線で柔らかくする。",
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
        "スペアパラメータ time・loop・on・radius を出し、time にキーを打つ (on は 1 が技法側、0 が比較側)",
        "Cd と value が書かれるので、レンダーでは Cd を発光に回すと結果が見える",
      ],
      notes: "グリッドの各点でGLSL版と同じ計算をし、value と Cd を書く。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
