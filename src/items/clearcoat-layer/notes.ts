/* クリアコート層(下地の上に薄い艶) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/clearcoat-layer.glsl|.hlsl・houdini/clearcoat-layer/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "球と結び目の下地は深い赤で鈍いのに、その上を細く鋭い白いハイライトが滑る。輪郭に近づくほど透明層の反射が強くなり、下地の色はそのまま透けて見える。",
  caution: "透明層の鏡面と環境反射を足すだけで、下地へ届く光の減衰は入れていない。coat の粗さを上げすぎると下地の鏡面と区別がつかなくなり、二層にする意味が消える。",
  tips: ["下地の粗さは0.5前後、coatの粗さは0.05〜0.15と大きく離すと二層が読み取れる", "coatのF0は0.04付近に固定し、強さはcoat量で調整する", "ハイライトの色は光の色のままにして、下地の色で染めない"],
  methods: {
    three: {
      lang: "ts",
      notes: "下地の拡散・鏡面に、粗さの違う透明層の鏡面と環境反射を足す二層計算。 ShaderMaterial に GLSL タブのソースをそのまま渡し、光と霧の uniform はデモの舞台と共有している。",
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
        "「スペアパラメータを作る」ボタンで cam_pos・light_dir・on・coat_amount・coat_roughness を出す",
      ],
      notes: "verify:hlsl と verify:houdini で確認した。build.py は cook して coat と Cd の属性ができ、値に広がりがあるかパラメータ変更で平均が変わることを確かめる作りになっている。点ごとの計算なので、画素単位の効果は近似になる。",
      verified: true,
    },
  },
};
export default notes;
