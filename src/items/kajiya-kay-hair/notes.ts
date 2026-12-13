/* カジヤ・ケイの髪のハイライト — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/kajiya-kay-hair.glsl|.hlsl・houdini/kajiya-kay-hair/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "髪の束を横切るように、明るい帯と色の付いた帯が 2 本走る。接線は毛束ごとの傾きではなくワールドのY方向で固定しているため、帯は束の傾きには追従しない。丸い点になる off とは形がまったく違う。",
  caution: "接線の向きが乱れると帯が割れて汚くなる。1 本ごとの透過や散乱は含まないので、逆光で髪が透ける感じは別途足す必要がある。",
  tips: [
    "接線は毛流れに沿って滑らかに作る。法線から毎回作ると帯が泳ぐ",
    "副ローブに髪の色を乗せ、主ローブは白に寄せると実物に近い",
    "接線を法線側へ少しずらす(shift)ことで 2 本の帯の間隔が決まる",
    "異方性 GGX は同じ考え方をエネルギー保存の形に直したもの",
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
        "「スペアパラメータを作る」ボタンで cam_pos・light_dir・on・shininess・shift・spec_strength を出し、on を 0 / 1 で切り替えて比べる",
      ],
      notes: "build.py は cook して term と Cd の属性ができること、on / off のどちらかで term に幅があること、on = 0 でも cook できることを確かめる組み立てになっている。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
  },
};
export default notes;
