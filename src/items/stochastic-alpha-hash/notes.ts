/* 確率的アルファ(ハッシュで画素を間引く) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/stochastic-alpha-hash.glsl|.hlsl・houdini/stochastic-alpha-hash/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "板の左はまばらな点の集まりで後ろがよく見え、右へ行くほど点が密になって面らしくなる。画素単位のざらつきが、透明度の階調そのものになっている。",
  caution: "そのままではノイズが目立つので、実物では時間方向の蓄積やぼかしと組み合わせる。このデモには蓄積がなく、ハッシュは画面座標固定なので、板が揺れると模様が画面に張り付いて泳いで見える。",
  tips: ["ハッシュは画面座標から作り、隣の画素と無相関にする", "透明度が0や1に近い所では間引きが目立たない。問題になるのは中間の値", "蓄積と組み合わせる場合は、フレームごとにハッシュをずらす"],
  methods: {
    three: {
      lang: "ts",
      notes: "画面座標のハッシュと透明度を比べ、残す画素だけを描く。深度は書く。 ShaderMaterial に GLSL タブのソースをそのまま渡し、光と霧の uniform はデモの舞台と共有している。",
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
        "「スペアパラメータを作る」ボタンで cam_pos・light_dir・on・alpha_max・cell_size を出す",
      ],
      notes: "verify:hlsl と verify:houdini で確認した。build.py は cook して keep と Cd の属性ができ、値に広がりがあるかパラメータ変更で平均が変わることを確かめる作りになっている。Houdini側では on は使われておらず、cell_size は画素単位ではなく乱数の種のずらしになる。点ごとの計算なので、画素単位の効果は近似になる。",
      verified: true,
    },
  },
};
export default notes;
