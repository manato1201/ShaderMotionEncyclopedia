/* 誘電体のF0(正面の反射率) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/dielectric-f0.glsl|.hlsl・houdini/dielectric-f0/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "正面を向いた所は反射が弱く下地の色が見え、輪郭に近づくほど環境の映り込みが急に強くなる。屈折率を上げると正面の反射も底上げされる。",
  caution: "F0は非金属の値で、金属では色付きの大きな反射率になる。粗い面では法線がばらつくので、輪郭の反射の立ち上がりは鈍くなる。",
  tips: ["F0は屈折率から計算し、見た目で盛らない。1.33の水で0.02、1.5のガラスで0.04が目安", "反射の色は染めず、光と環境の色のままにする", "粗さと組み合わせるときは、反射の量ではなく広がりを粗さで変える"],
  methods: {
    three: {
      lang: "ts",
      notes: "屈折率からF0を計算し、Schlick近似で視線角による反射率の変化を付ける。 ShaderMaterial に GLSL タブのソースをそのまま渡し、光と霧の uniform はデモの舞台と共有している。",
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
        "「スペアパラメータを作る」ボタンで cam_pos・light_dir・on・ior・roughness を出す",
      ],
      notes: "verify:hlsl と verify:houdini で確認した。build.py は cook して f0 と Cd の属性ができ、値に広がりがあるかパラメータ変更で平均が変わることを確かめる作りになっている。点ごとの計算なので、画素単位の効果は近似になる。",
      verified: true,
    },
  },
};
export default notes;
