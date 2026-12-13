/* 透過と厚み(厚い所ほど色が濃い) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/transmission-thickness.glsl|.hlsl・houdini/transmission-thickness/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "球の中心ほど濃い琥珀色になり、縁に近づくほど吸収は弱まる。ただし最外周ではフレネル反射が支配的になり、後ろの縞は反射に隠れてそのままは見えない。",
  caution: "このデモの厚みは球の弦の長さからの近似で、任意の形では厚みを別途用意する必要がある。吸収を強くしすぎると中心が真っ黒になり、素材の色が読めなくなる。",
  tips: ["吸収はチャンネルごとに係数を変える。残したい色の係数を小さくする", "厚みは実寸に比例させる。大きさが変わっても濃さが合う", "表面の反射はフレネルで別に足し、透過と分ける"],
  methods: {
    three: {
      lang: "ts",
      notes: "球の弦の長さを厚みとし、Beer-Lambertの吸収で背景の色を落とす近似。 ShaderMaterial に GLSL タブのソースをそのまま渡し、光と霧の uniform はデモの舞台と共有している。",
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
        "「スペアパラメータを作る」ボタンで cam_pos・light_dir・on・sigma・thickness_scale を出す",
      ],
      notes: "verify:hlsl と verify:houdini で確認した。build.py は cook して thickness と Cd の属性ができ、値に広がりがあるかパラメータ変更で平均が変わることを確かめる作りになっている。点ごとの計算なので、画素単位の効果は近似になる。",
      verified: true,
    },
  },
};
export default notes;
