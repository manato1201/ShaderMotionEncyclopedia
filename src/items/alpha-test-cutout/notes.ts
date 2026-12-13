/* アルファテストの切り抜き(葉の板) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/alpha-test-cutout.glsl|.hlsl・houdini/alpha-test-cutout/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "三枚の板から葉の形だけが残り、板の四角い縁は消える。後ろの球が葉の隙間から見え、捨てた画素は深度も書かないため板同士の重なりは破綻しにくいが、素材自体は transparent: true のままなので描画順の対象にはなる。",
  caution: "しきい値の境界は画素単位で硬いので、遠くでは葉が痩せたりちらついたりする。実物のテクスチャではミップマップで透明度の平均が下がる分を補正しないと遠景で消えていくが、このデモの透明度は式で作るためミップは使っていない。",
  tips: ["cutoffは0.5前後。葉の縁のぼかしはテクスチャ側に持たせる", "影にも同じ切り抜きを入れないと、四角い影が落ちる", "遠景では透明度の平均を保つ補正を入れると、痩せを抑えられる"],
  methods: {
    three: {
      lang: "ts",
      notes: "葉の形の透明度を式で作り、しきい値未満の画素をdiscardする。両面描画。 ShaderMaterial に GLSL タブのソースをそのまま渡し、光と霧の uniform はデモの舞台と共有している。",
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
        "「スペアパラメータを作る」ボタンで cam_pos・light_dir・on・cutoff・leaf_scale を出す",
      ],
      notes: "verify:hlsl と verify:houdini で確認した。build.py は cook して keep と Cd の属性ができ、値に広がりがあるかパラメータ変更で平均が変わることを確かめる作りになっている。Houdini側では on は使われておらず、keep は常時しきい値判定になる。点ごとの計算なので、画素単位の効果は近似になる。",
      verified: true,
    },
  },
};
export default notes;
