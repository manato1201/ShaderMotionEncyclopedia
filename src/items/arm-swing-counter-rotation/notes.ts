/* 歩行の腕振りと体幹の反回旋 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/arm-swing-counter-rotation.glsl|.hlsl・houdini/arm-swing-counter-rotation/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "左脚が前に出るとき右腕が前に出ているか、肩と骨盤の回旋が逆向きかを見る。",
  caution: "荷物を持つと腕振りは減り、体幹の回旋で補う。振りの大きさは速度で変わる。",
  tips: ["対側同士を同期させる", "肩と骨盤を逆に回す"],
  methods: {
    three: {
      lang: "ts",
      notes: "歩行位相 sin で脚・腕・骨盤・肩を駆動する。on は腕を反対側の脚へ同期し肩を骨盤と逆に回す。8 歩行周期でループが一致する。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "歩行位相で脚を振り、on では腕を反対側の脚に同期させる側面図の最小形。8 歩行周期でループする。 glslangValidator で頂点・フラグメント両段のコンパイルを確認した。",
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
