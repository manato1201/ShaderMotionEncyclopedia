/* 辺の色がつながるタイル模様（ワンタイル） — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/wang-tiles-edge-matching.glsl|.hlsl・houdini/wang-tiles-edge-matching/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "道（茶）と川（青）の線がタイルの境目で途切れずにつながっているかを見る。",
  caution: "辺の色の組み合わせが少ないと、並べられない場所が出る。種類を増やすか制約を緩める。",
  tips: ["左と上の辺に合うタイルを選ぶだけで敷ける", "辺の色を増やすと模様の複雑さが上がる"],
  methods: {
    three: {
      lang: "ts",
      notes: "実物の場面を組み、絵は時間 t と比較の on だけで決める。位相は t / 6 の小数部で、ループの頭と尻が一致する。off は「辺の色が合わず道が途切れる」、on は「辺の色が合って道が続く」。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "タイル 8×6 の辺の色を共有辺のハッシュで決め、隣と一致させて道と川をつなぐ最小形。off はタイルごとに決めて途切れさせる。 glslangValidator で頂点・フラグメント両段のコンパイルを確認した。",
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
