/* 発光マスク(光る配線だけを光らせる) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/emissive-mask.glsl|.hlsl・houdini/emissive-mask/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "暗い板と横の球の上で格子の配線と交点の丸だけが強く光る。板が揺れても光る線は板に張り付き、光っていない部分は通常の陰影のままである。",
  caution: "発光が強すぎると、ブルームのある環境では線が太って見え細い模様が潰れる。このデモ自体にブルームはない。発光部分にも陰影を残すかどうかを決めておかないと、平らな貼り絵になる。",
  tips: ["発光の強さは1を超える値にして、ブルームに拾わせる", "マスクの縁はわずかにぼかすと、光のにじみらしくなる", "光る部分の割合は面積の2割以下に抑えると、暗さとの対比が効く"],
  methods: {
    three: {
      lang: "ts",
      notes: "格子と交点の式でマスクを作り、発光色にだけ掛ける。 ShaderMaterial に GLSL タブのソースをそのまま渡し、光と霧の uniform はデモの舞台と共有している。",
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
        "「スペアパラメータを作る」ボタンで cam_pos・light_dir・on・emissive_strength・line_width を出す",
      ],
      notes: "verify:hlsl と verify:houdini で確認した。build.py は cook して emissive_mask と Cd の属性ができ、値に広がりがあるかパラメータ変更で平均が変わることを確かめる作りになっている。Houdini側のマスクは格子の線だけで、交点の丸は含まない。点ごとの計算なので、画素単位の効果は近似になる。",
      verified: true,
    },
  },
};
export default notes;
