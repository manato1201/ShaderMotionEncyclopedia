/* チェレンコフ放射(青く光るプール) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/cherenkov-radiation.glsl|.hlsl・houdini/cherenkov-radiation/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "水面越しに俯瞰したプールの中で、燃料棒の周りの青い発光と、粒子の後方へ開く円錐の開き角。速度が決まれば角度も決まる。",
  caution: "真空中の光速は超えられず、媒質中の光速を超える現象である。閾値速度未満では起こらない。",
  tips: ["円錐角を速度で決める", "青色に寄せる"],
  methods: {
    three: {
      lang: "ts",
      notes: "屈折率と速度から円錐角を計算し、加算合成の円錐で粒子の後方へ引く。燃料棒の周囲も青く発光させる。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "β=0.90、屈折率 1.33 から cosθ=1/(nβ) で決まる約 33° の円錐を、粒子の後方へ引く最小形。 glslangValidator で頂点・フラグメント両段のコンパイルを確認した。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL 版と同じ計算を、定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。dxc(Linux版 v1.10、警告もエラー扱い)で VSMain/PSMain のコンパイルを確認した。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置き、Orientation を XY Plane、Size を 8 × 4.5、Rows 45・Columns 80 にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで time・loop・on を出し、time にキーを打つ",
        "Cd と value(効果の強さ)が書かれる。レンダーでは Cd を色・発光に回す",
      ],
      notes: "グリッドの各点に Cd(見た目の色)と value(効果の強さ)を書く。on を 0 にすると比較の off になり value は 0 になる。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
