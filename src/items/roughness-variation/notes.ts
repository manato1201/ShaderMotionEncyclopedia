/* 粗さのムラ(指紋と汚れのつや消し) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/roughness-variation.glsl|.hlsl・houdini/roughness-variation/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "暗い球のハイライトが、斑の所だけ広がって弱くなる。球が回ると、つやの消えた斑がハイライトを横切るたびに光の形が崩れる。",
  caution: "ムラが強すぎると素材そのものがまだらに見える。粗さのムラは色のムラと重ねすぎず、どちらか一方を主役にする。",
  tips: ["このデモの粗さは0.35〜0.85の範囲で動く。幅をこれより広げると素材そのものがまだらに見えやすい", "細かい粒と大きな斑を重ねると、指紋のようなスケール感が出る", "金属や暗い素材ほど粗さのムラが読み取れる"],
  methods: {
    three: {
      lang: "ts",
      notes: "物体座標のノイズで粗さだけを変え、色と法線はそのままにする。 ShaderMaterial に GLSL タブのソースをそのまま渡し、光と霧の uniform はデモの舞台と共有している。",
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
        "「スペアパラメータを作る」ボタンで cam_pos・light_dir・on・variation・smudge_scale を出す",
      ],
      notes: "verify:hlsl と verify:houdini で確認した。build.py は cook して roughness と Cd の属性ができ、値に広がりがあるかパラメータ変更で平均が変わることを確かめる作りになっている。点ごとの計算なので、画素単位の効果は近似になる。",
      verified: true,
    },
  },
};
export default notes;
