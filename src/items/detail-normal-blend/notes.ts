/* ディテール法線の合成(粗い凹凸+細かい凹凸) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/detail-normal-blend.glsl|.hlsl・houdini/detail-normal-blend/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "板全体の大きな明暗のうねりはそのままに、その上に細かい粒の陰影が重なる。板が揺れると細かい粒と大きなうねりの両方の光り方が変わる。アルベドにも大きなうねりの明暗が掛かっている。",
  caution: "法線をそのまま足して正規化すると、細かい凹凸が弱まったり向きがずれたりする。細かい法線のスケールが画素より細かくなると、ちらつきの原因になる。",
  tips: ["合成はWhiteout方式(vec3(n1.xy+n2.xy, n1.z*n2.z))が安くて破綻しにくい", "細かい法線の強さは距離で弱めると遠景のちらつきを抑えられるが、このデモにはその距離フェードは入っていない", "粗い法線と細かい法線でスケールを6倍以上離すと役割が分かれる"],
  methods: {
    three: {
      lang: "ts",
      notes: "高さの勾配から二つの法線を作り、Whiteout方式で合成して接空間から戻す。 ShaderMaterial に GLSL タブのソースをそのまま渡し、光と霧の uniform はデモの舞台と共有している。",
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
        "「スペアパラメータを作る」ボタンで cam_pos・light_dir・on・detail_strength・detail_scale を出す",
      ],
      notes: "verify:hlsl と verify:houdini で確認した。build.py は cook して detail と Cd の属性ができ、値に広がりがあるかパラメータ変更で平均が変わることを確かめる作りになっている。Houdini側はWhiteout合成ではなくノイズ値で法線を傾ける近似。点ごとの計算なので、画素単位の効果は近似になる。",
      verified: true,
    },
  },
};
export default notes;
