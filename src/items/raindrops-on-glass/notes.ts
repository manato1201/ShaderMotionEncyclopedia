/* ガラスを伝う雨滴 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/raindrops-on-glass.glsl|.hlsl・houdini/raindrops-on-glass/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "on では明かりが滴の中だけ反転して小さく映り、大きな滴が尾を引いて下へ伝う。off では同じ街明かりがただぼんやり見えるだけになる。滴の縁の細いハイライトと、伝った跡に残る細い筋が雨らしさを作る。",
  caution: "滴を均一な格子に並べると模様に見える。セル内の位置・大きさ・伝い始める時刻をハッシュでばらすこと。背景をずらす量が大きすぎると滴がレンズではなく穴に見える。",
  tips: [
    "滴は「背景をずらして引く」ことで作る。滴自体に色を塗るより本物らしくなる",
    "伝う滴の速度は下へ行くほど少し上げる。吸収して重くなる感じが出る",
    "静止した小滴を大量に置くと、伝う滴が少なくても雨の密度が伝わる",
    "伝い始める時刻をループ秒数の約数にそろえると継ぎ目が出ない",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "窓の板に ShaderMaterial を貼り、背景の街明かりも同じシェーダーで描く。uOn=0 で滴を消す。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "デモが実際に使うソース。セルごとに滴の位置と時刻をハッシュで決め、滴の内側だけ背景の座標を反転・圧縮して引く。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL 版と同じ計算を、定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Grid(XY 面・2 × 2・33 × 33)を置く(窓ガラスの面)",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで time・amount・on を出す",
        "Cd が窓越しの色、f@value が滴による背景のずれ量になる",
      ],
      notes: "グリッドの各点で滴のマスクと屈折のずれ量を計算し、Cd に背景色、value にずれ量を書く。on=0 でずれが消える。",
      verified: true,
    },
  },
};
export default notes;
