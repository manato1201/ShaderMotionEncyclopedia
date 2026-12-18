/* Lシステム(文字列の書き換え) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/l-system-string-rewriting.glsl|.hlsl・houdini/l-system-string-rewriting/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "世代が進むごとに枝が 2〜3 本ずつ分かれて増え、末端に葉が付く様子を見る。off は枝のない一本の茎のまま。",
  caution: "世代を進めすぎると要素数が指数的に増えて描画が重くなる。",
  tips: ["分岐角と長さの比で樹形が決まる", "確率的規則で個体差が出せる"],
  methods: {
    three: {
      lang: "ts",
      notes: "ShaderMaterial に GLSL タブのソースをそのまま渡し、uTime と uOn(比較の on/off)を切り替える。デモ本体とは別の最小形で、描画確認は未実施。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "世代が進むごとに枝を増やす最小形。デモ側は再帰で枝を生成し、こちらは世代ごとの出現で同じ考え方を示す。 glslangValidator で頂点・フラグメント両段のコンパイルを確認した。",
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
