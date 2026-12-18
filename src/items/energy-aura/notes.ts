/* エネルギーオーラ — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/energy-aura.glsl|.hlsl・houdini/energy-aura/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";
const notes: ItemNotes = {
  lookFor: "オーラは足元で太く、頭の上へ舌のように伸びてちぎれる。縁はノイズで揺れて常に形が変わり、体の中心に近いほど白く明るい。人物そのものは膜の内側で影として読める。",
  caution: "均一な楕円のグラデーションにすると、ただの発光する卵になる。縁を上昇ノイズで崩し、上端でちぎれるように消すことが炎らしさの芯。加算合成では背景が明るいと消えるので注意。",
  tips: [
    "幅の包絡は下で太く上で細くし、縁だけノイズで揺らす",
    "色は中心の白から外側の色へ。明るさと色を別々に決めると調整しやすい",
    "上昇は周期ノイズのクロスフェードでループの継ぎ目を消す",
  ],
  methods: {
    three: { lang: "ts", notes: "人物の後ろに板を置き、板のシェーダーでオーラの膜を描く。uOn でオーラの有無、uAmount で明るさを切り替える。", verified: true },
    glsl: { lang: "glsl", notes: "板の uv に対して体の幅の包絡と上昇する周期ノイズで膜の形を作り、中心からの距離で色を引く。off では透明になる。", verified: true },
    hlsl: { lang: "hlsl", notes: "GLSL 版と同じ計算を、定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。 dxc(Linux版 v1.10)でコンパイル確認済み。", verified: true },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置き、Orientation を XY Plane、Size を 4 × 2.25、Rows 45・Columns 80 にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで time・loop・amount・on を出し、time にキーを打つ",
        "Cd を色として表示し、value で効果の強さの分布を確かめる",
      ],
      notes: "グリッドの各点にオーラの色を Cd、明るさを value に書く。on を 0 にすると何も残らない。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
