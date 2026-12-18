/* 調光レンズ(フォトクロミズム) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/photochromism-uv.glsl|.hlsl・houdini/photochromism-uv/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "日差しの強さとレンズの暗さの対応と、室内へ戻った後のゆっくりした回復。",
  caution: "車のフロントガラス越しでは紫外線が遮られ、あまり暗くならない。反応は繰り返しで劣化する。",
  tips: ["戻りを遅くする", "温度依存を入れる"],
  methods: {
    three: {
      lang: "ts",
      notes: "紫外線量を周期で変え、レンズの不透明度を遅れて追従させる。背景と光も屋外・室内で切り替える。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "紫外線量に対してレンズの暗さが遅れて追従し、透過率 88% から 18% へ変わる考え方の最小形。 glslangValidator で頂点・フラグメント両段のコンパイルを確認した。",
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
