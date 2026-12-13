/* 接線方向の異方性(円盤の筋に沿う光) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/tangent-flow-anisotropy.glsl|.hlsl・houdini/tangent-flow-anisotropy/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "円盤のハイライトが丸い点ではなく、筋に沿った弧に伸びる。円盤が揺れると弧が筋の上を滑る。onでは弧の追加に加えて基礎の粗さも0.35から約0.66へ上がるため、差は異方性だけではない。",
  caution: "接線の向きが途中で途切れると、ハイライトの伸びる向きもそこで折れる。筋の向きはUVや流れの場で連続に用意する必要がある。",
  tips: ["接線は筋の向きに揃え、法線と直交させる", "異方性の強さは1に近づけすぎると、ハイライトが線になって細すぎる", "細かい筋の明暗を重ねると、ヘアライン加工らしく見える"],
  methods: {
    three: {
      lang: "ts",
      notes: "同心円の接線方向へハイライトを引き伸ばすKajiya-Kay型の近似。 ShaderMaterial に GLSL タブのソースをそのまま渡し、光と霧の uniform はデモの舞台と共有している。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "デモが実際に使っているソース。`//== vertex ==` と `//== fragment ==` の見出しで 2 段に分けて渡す。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "verify:hlsl と verify:houdini で確認した。GLSLと同じ計算で、霧は含まない。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Sphere を置き、Primitive Type を Polygon Mesh にする(Rows 48・Columns 64)",
        "Normal SOP をつなぎ、Add Normals to を Points にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで cam_pos・light_dir・on・anisotropy・shininess を出す",
      ],
      notes: "verify:hlsl と verify:houdini で確認した。build.py は cook して aniso_spec と Cd の属性ができ、値に広がりがあるかパラメータ変更で平均が変わることを確かめる作りになっている。Houdini側の接線は同心円の向きではなく cross(Y, N) で作る近似。点ごとの計算なので、画素単位の効果は近似になる。",
      verified: true,
    },
  },
};
export default notes;
