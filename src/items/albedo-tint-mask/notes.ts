/* アルベドの色替えマスク(塗り分け) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/albedo-tint-mask.glsl|.hlsl・houdini/albedo-tint-mask/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "骨色の板と横の球に、円と斜め帯の所だけ差し色が乗る。縁はわずかにぼけており、板が揺れても塗り分けは板に張り付いたまま動く。",
  caution: "マスクの縁が硬すぎると切り絵のようになり、ぼかしすぎると色がにじむ。色替え先の明るさは元のアルベドに合わせないと、陰影の階調が壊れる。",
  tips: ["マスクは0..1の値として持ち、色の決定と分けておくと差し替えやすい", "縁のぼかし0.03はUV単位の値で、画素数とは直接対応しない", "差し色は明度を元の色に近づけると、素材感が保たれる"],
  methods: {
    three: {
      lang: "ts",
      notes: "円と帯の式でマスクを作り、アルベドだけを差し色へ混ぜる。 ShaderMaterial に GLSL タブのソースをそのまま渡し、光と霧の uniform はデモの舞台と共有している。",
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
        "「スペアパラメータを作る」ボタンで cam_pos・light_dir・on・tint_strength・edge_soft を出す",
      ],
      notes: "verify:hlsl と verify:houdini で確認した。build.py は cook して mask と Cd の属性ができ、値に広がりがあるかパラメータ変更で平均が変わることを確かめる作りになっている。点ごとの計算なので、画素単位の効果は近似になる。",
      verified: true,
    },
  },
};
export default notes;
