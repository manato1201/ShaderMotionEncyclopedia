/* PCFの柔らかい影(近傍平均) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/shadow-pcf-soft.glsl|.hlsl・houdini/shadow-pcf-soft/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "球の影の縁が、off の硬い輪郭から on では半径0.09間隔の9点平均で滑らかに薄くなる。球が動いても縁のぼけ幅は変わらないのが、距離で幅が変わる PCSS との違いになる。",
  caution: "ぼけ幅が固定なので、接地部までぼけて浮いて見えることがある。サンプル数が足りないと縁に階段やノイズが残る。このデモには影マップもバイアスも入っていない。",
  tips: [
    "サンプルの配置を回転させると、少ない数でも階段が目立たない",
    "実物の影マップでは解像度とぼかし半径をセットで決める。このデモの半径はワールド単位で、解像度とは無関係",
    "接触部を硬く、離れるほど柔らかくしたいときは PCSS へ進む",
    "影は直接光だけを弱める。環境光まで消すと真っ黒になる",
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
        "「スペアパラメータを作る」ボタンで cam_pos・light_dir・on・pcf_radius・shadow_strength を出し、on を 0 / 1 で切り替えて比べる",
      ],
      notes: "build.py は cook して term と Cd の属性ができること、on / off のどちらかで term に幅があること、on = 0 でも cook できることを確かめる組み立てになっている。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
  },
};
export default notes;
