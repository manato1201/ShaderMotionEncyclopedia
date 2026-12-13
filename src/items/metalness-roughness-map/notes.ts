/* 金属度・粗さマップ(質感の分布図) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/metalness-roughness-map.glsl|.hlsl・houdini/metalness-roughness-map/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "板は4×4の区画に分かれ、右へ行くほど金属らしく色付きの反射になり、上へ行くほど反射がぼやける。左下は灰色の拡散、右下は差し色に染まった鏡に近い金属、右上は荒れた金属になる。",
  caution: "金属度の中間値は実在の素材にはほぼ無いので、区画の境界はぼかしすぎない。粗さの分布図は色空間をリニアにしておかないと、意図よりつやが出る。",
  tips: ["金属の区画では反射がアルベドの色に染まる。金属の色は反射の色として選ぶ", "粗さの変化はハイライトの広がりで読めるよう、光源を小さく強くする", "境界に細い暗い線を入れると分布図の区画が読み取りやすい"],
  methods: {
    three: {
      lang: "ts",
      notes: "分布図はテクスチャの代わりに区画の式で作り、金属度と粗さを画素ごとに決める。 ShaderMaterial に GLSL タブのソースをそのまま渡し、光と霧の uniform はデモの舞台と共有している。",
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
        "「スペアパラメータを作る」ボタンで cam_pos・light_dir・on・cells・rough_max を出す",
      ],
      notes: "verify:hlsl と verify:houdini で確認した。build.py は cook して metalness と Cd の属性ができ、値に広がりがあるかパラメータ変更で平均が変わることを確かめる作りになっている。点ごとの計算なので、画素単位の効果は近似になる。",
      verified: true,
    },
  },
};
export default notes;
