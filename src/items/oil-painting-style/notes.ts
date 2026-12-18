/* 油絵風 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/oil-painting-style.glsl|.hlsl・houdini/oil-painting-style/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor:
    "空・雲・山・水面が、向きのある筆の跡で塗られる。跡は稜線や水平線に沿って流れ、片側が明るく片側が暗いので、絵の具が盛り上がって見える。",
  caution:
    "跡の向きをそろえないと汚れた写真になる。大きな筆だけでは形が消えるので、細部には細い筆を重ねる。",
  tips: [
    "升目ごとに 1 本の跡を置き、重なりの順は乱数で決める",
    "跡の向きは明るさの勾配に直角にする",
    "大・中・細部の 3 段に分け、細い筆は色の変化が大きい所だけに使う",
    "毛筋と片側の明暗で厚塗り感が出る",
  ],
  methods: {
    three: {
      lang: "ts",
      notes:
        "デモが実際に使うソース。描き込んだ風景を筆の跡の集まりに置き換える。升目の周り 9 個の跡を調べ、乱数の順位が高いものを上にする。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes:
        "テクスチャを使わない最小形。風景を式で作り、段階化と筋のノイズで油絵らしくする。`//== vertex ==` と `//== fragment ==` の見出しで 2 段に分ける。uOn=0 が比較の off。",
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
        "Geometry の中に Grid を置き、Orientation を XY Plane、Size を 8 × 4.5、Rows 90・Columns 160 にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで time・loop・on・intensity を出し、time にキーを打つ",
        "Cd と fx(効果の強さ)が書かれる。レンダーでは Cd を色・発光に回す",
      ],
      notes: "グリッドの各点に Cd(見た目の色)と fx(効果の強さ)を書く。on を 0 にすると比較の off の状態になる。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
