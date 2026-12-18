/* ゲルストナー波の重ね合わせと急峻さ配分 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/gerstner-wave-displacement.glsl|.hlsl・houdini/gerstner-wave-displacement/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "on では波頭が尖り谷が丸くなり、ブイが波頭で持ち上がる。off の丸いサイン波と比べ、急峻さ合計が 1 以下に収まる点を見る。",
  caution: "急峻さ係数・波数・振幅の積の合計が1を超えると波頭が自己交差してループになる。",
  tips: ["波ごとに急峻さ係数を配分して積の合計を1以下に抑える", "法線は各波の寄与を足して解析的に求められる"],
  methods: {
    three: {
      lang: "ts",
      notes: "ShaderMaterial に GLSL タブのソースをそのまま渡し、uTime と uOn(比較の on/off)を切り替える。デモ本体とは別の最小形で、描画確認は未実施。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "波長 4.6/2.5/1.45m の 3 波を重ね、on では波頭側へ寄せて尖らせる海面の断面の最小形。 glslangValidator で頂点・フラグメント両段のコンパイルを確認した。",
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
