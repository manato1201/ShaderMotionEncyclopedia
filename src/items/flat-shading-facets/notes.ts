/* フラットシェーディング(面ごとの法線) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/flat-shading-facets.glsl|.hlsl・houdini/flat-shading-facets/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "二十面体の 1 つ 1 つの面で拡散と鏡面が均一になり、面の境目で明るさが段差になる(環境光の分だけ面内でも滑らかに変わる)。回転すると面ごとに明るさが切り替わり、滑らかな off とは形の読み方が変わる。",
  caution: "微分は 2×2 画素の単位で求まるため、画面上の面が小さいと明るさがざらつく。法線マップの細部とは併用できず、曲面の滑らかさは意図的に失われる。",
  tips: [
    "ジオメトリを非インデックス化して面法線を持たせる方法もある。微分は後付けで効く",
    "ローポリの輪郭と色数を絞ると、面の集まりとして絵が締まる",
    "鏡面を少し残すと面の向きが読み取りやすくなる",
    "面の法線は視線と逆向きなら反転させて、裏面でも破綻しないようにする",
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
        "「スペアパラメータを作る」ボタンで cam_pos・light_dir・on・spec_strength・ambient を出し、on を 0 / 1 で切り替えて比べる",
      ],
      notes: "build.py は cook して term と Cd の属性ができること、on / off のどちらかで term に幅があること、on = 0 でも cook できることを確かめる組み立てになっている。Houdini側は点法線のままで面法線にはならず、on は鏡面の有無だけを切り替える。Houdini 側は点の法線で明暗を計算する近似で、on は鏡面の有無だけを切り替えるため面法線への切替にはならない。面ごとの均一さは Primitive の法線を使うと再現できる。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
  },
};
export default notes;
