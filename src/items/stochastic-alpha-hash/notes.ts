/* 確率的アルファ(ハッシュで画素を間引く) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/stochastic-alpha-hash.glsl|.hlsl・houdini/stochastic-alpha-hash/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "葉カード620枚のうち約58%だけが残り、木漏れ日のように向こう側が透ける。off では全ての葉が残って壁になる。",
  caution: "このデモは葉カード単位の間引きで、画素単位の確率的アルファ(GLSLタブの計算例)とは粒度が違う。画素単位ではノイズが目立つので、実物では時間方向の蓄積やぼかしと組み合わせる。",
  tips: ["残す割合を変えると透け具合が変わる(このデモは約58%)", "画素単位の版ではハッシュを画面座標から作り、隣の画素と無相関にする", "蓄積と組み合わせる場合は、フレームごとにハッシュをずらす"],
  methods: {
    three: {
      lang: "ts",
      notes: "画素単位版のマテリアル生成で、画面座標のハッシュと透明度を比べ、残す画素だけを描く(深度は書く)。ShaderMaterial に GLSL タブのソースをそのまま渡す。デモ本体は葉カード単位の間引きで、この three.ts はデモでは使っていない。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "画素単位版の計算例で、デモ(葉カード単位の間引き)では使っていない。`//== vertex ==` と `//== fragment ==` の見出しで 2 段に分けて渡す。",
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
