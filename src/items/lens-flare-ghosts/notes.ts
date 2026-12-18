/* レンズフレアのゴースト像列 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/lens-flare-ghosts.glsl|.hlsl・houdini/lens-flare-ghosts/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "像が光源と中心を結ぶ直線上に並び、太陽の移動に連動して反対側へ移る様子を見る。",
  caution: "配置を適当にすると嘘らしくなる。遮蔽で光源が隠れたら消す必要がある。",
  tips: ["中心を通る直線上に並ぶ", "遮蔽で消えるべき"],
  methods: {
    three: {
      lang: "ts",
      notes: "太陽位置から中心を挟んだ反対側へ倍率を変えて絞り形スプライトを並べる。横の筋も加える。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "太陽と画面中心を結ぶ直線の反対側へ、倍率を変えてゴースト像 7 個を並べる最小形。 glslangValidator で頂点・フラグメント両段のコンパイルを確認した。",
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
