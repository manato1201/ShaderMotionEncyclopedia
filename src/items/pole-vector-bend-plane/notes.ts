/* IKのポールベクター(肘の向き) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/pole-vector-bend-plane.glsl|.hlsl・houdini/pole-vector-bend-plane/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "手の位置は同じでも、補助点を回すと肘だけが周りを回ること。",
  caution: "補助点が骨の軸に近づくと向きが不安定になる。補助点自体の動きが暴れると関節も暴れる。",
  tips: ["補助点は軸から離して置く", "補助点の動きは滑らかにする"],
  methods: {
    three: {
      lang: "ts",
      notes: "余弦定理で肘の高さを求め、ポール方向の直交成分へ肘を置く2ボーンIK。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "2ボーンIKの肘を、肩・手・ポールが作る平面内でポール側へ解く。ポールは周回する。off は肘が真下。",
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
        "スペアパラメータ time・loop・on・upper・fore を出し、time にキーを打つ (on は 1 が技法側、0 が比較側)",
        "@P が技法の位置へ移り Cd・value・pscale が書かれる。Copy to Points で球を置くと形が見える",
      ],
      notes: "グリッドの各点をGLSL版と同じ計算で技法の位置へ移し、Cd・value・pscale を書く。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
