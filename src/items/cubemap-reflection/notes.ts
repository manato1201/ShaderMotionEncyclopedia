/* キューブマップ反射(環境を映す金属) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/cubemap-reflection.glsl|.hlsl・houdini/cubemap-reflection/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "球と結び目に窓のような明るい矩形と差し色の帯が映り、形が回ると映り込みが表面を滑る。粗さを上げると映り込みがぼやけて広がる。",
  caution: "キューブマップは撮影した一点の環境しか持たないので、場所を移動すると映り込みが実景とずれる。粗さによるぼかしはミップマップ任せなので、解像度が低いとぼけが粗くなる。",
  tips: ["粗さはミップの段数に対応させる。roughness×4段が目安", "金属では映り込みにアルベドの色が掛かる。非金属では掛からない", "環境の絵は明暗の差を大きくすると、形が読み取りやすくなる"],
  methods: {
    three: {
      lang: "ts",
      notes: "6面のキャンバスから作ったキューブマップを反射ベクトルで引き、粗さでミップをぼかす。 ShaderMaterial に GLSL タブのソースをそのまま渡し、光と霧の uniform はデモの舞台と共有している。",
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
        "「スペアパラメータを作る」ボタンで cam_pos・light_dir・on・roughness・reflection を出す",
      ],
      notes: "verify:hlsl と verify:houdini で確認した。build.py は cook して fresnel と Cd の属性ができ、値に広がりがあるかパラメータ変更で平均が変わることを確かめる作りになっている。Houdini側はキューブマップを引かず、反射方向から式で環境色を作る近似。点ごとの計算なので、画素単位の効果は近似になる。",
      verified: true,
    },
  },
};
export default notes;
