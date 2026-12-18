/* 空白のシルエットで先に見せる出現 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/negative-space-first-reveal.glsl|.hlsl・houdini/negative-space-first-reveal/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "実体が入る前に輪郭が読めるか。実体が入った瞬間に予感と一致する点を見る。",
  caution: "空白の形が主題と結びつかないと、単なる背景の模様として読まれてしまう。",
  tips: ["空白の形は主題の輪郭と一致させる", "背景の他の要素を静かに保つ"],
  methods: {
    three: {
      lang: "ts",
      notes: "人物形の穴あき壁と背後の光で輪郭だけを見せ、次に実体の人物を重ねて前へ歩み出させる。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "頭と体のカプセルSDFで人物形の穴を作り、光漏れで輪郭を先行表示してから実体を重ねる。off は穴の先行なしで実体が直接現れる。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL版と同じ計算を定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。dxcでコンパイル確認済み。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置き、Orientation を XY Plane、Size を 8 × 4.5、Rows 45・Columns 80 にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "スペアパラメータ time・loop・on・lead_sec を出し、time にキーを打つ (on は 1 が技法側、0 が比較側)",
        "Cd と value が書かれるので、レンダーでは Cd を発光に回すと結果が見える",
      ],
      notes: "グリッドの各点でGLSL版と同じ計算をし、value と Cd を書く。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
