/* GGX鏡面反射(粗さで広がるハイライト) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/ggx-specular.glsl|.hlsl・houdini/ggx-specular/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "3つの球は粗さ0.18・0.38・0.62で、中央の球だけ半径も大きい。左の滑らかな球は小さく強い点、右の粗い球は広く弱い光の溜まりになる。offへの切替は中央の球だけに効き、左右はGGXのままなので、裾の残り方は中央の球で比べる。",
  caution: "粗さを 0 に近づけると分布が針のように細くなり、画素より小さいハイライトがちらつく。拡散側を (1 − F) で減らさないと、光の総量が入ってきた量を超えて明るくなり過ぎる。",
  tips: [
    "分布の式では α = roughness² を使う。粗さをそのまま入れると変化が急すぎる",
    "G(遮蔽)を省くと、視線が浅い縁のあたりで光り過ぎる",
    "F0 は誘電体でおよそ 0.04。金属では 0.5〜1.0 の色付きの値になる",
    "環境光の映り込みは別途、粗さでぼかした環境マップ(IBL)が要る",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "ShaderMaterial に GLSL タブのソースをそのまま渡し、光と霧の uniform はデモの舞台と共有している。uOn で比較の off / on を切り替える。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "デモが実際に使っているソース。`//== vertex ==` と `//== fragment ==` の見出しで 2 段に分けて渡す。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL と同じ計算(霧を含む)を定数バッファ+頂点/ピクセルシェーダーで書いた。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Sphere を置き、Primitive Type を Polygon Mesh にする(Rows 48・Columns 64)",
        "Normal SOP をつなぎ、Add Normals to を Points にして点の法線 N を作る",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで cam_pos・light_dir・on・roughness・f0・spec_strength を出し、on を 0 / 1 で切り替えて比べる",
      ],
      notes: "build.py は cook して term と Cd の属性ができること、on / off のどちらかで term に幅があること、on = 0 でも cook できることを確かめる組み立てになっている。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
  },
};
export default notes;
