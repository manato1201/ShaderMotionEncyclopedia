/* IBL(環境マップによる照明) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/ibl-environment-map.glsl|.hlsl・houdini/ibl-environment-map/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "色も大きさも違う3つの金属球に、空の青・地平の暖色・光る帯が映り込む。左の滑らかな球は景色の境目が鋭く、右の粗い球では全部が混ざって柔らかい明暗になる。offへの切替は中央の球だけに効き、左右は環境反射のまま。",
  caution: "実物では環境マップの解像度と粗さごとのぼかし(プリフィルタ)が品質を決めるが、このデモにはマップもミップもなく、2枚の式の絵の混合で代用している。遮蔽を考えないので、凹んだ所まで環境光が入り込んで浮いて見えることがある。",
  tips: [
    "粗さごとのミップを事前に作っておくと、引くだけでぼけた映り込みになる",
    "金属は拡散を消し、反射色に素材の色を乗せる",
    "拡散の環境光は SH プローブ、鏡面は IBL と役割を分けると安い",
    "環境の明るさは露出とセットで決める。HDR の範囲が要る",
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
        "「スペアパラメータを作る」ボタンで cam_pos・light_dir・on・roughness・metalness・env_strength を出し、on を 0 / 1 で切り替えて比べる",
      ],
      notes: "build.py は cook して term と Cd の属性ができること、on / off のどちらかで term に幅があること、on = 0 でも cook できることを確かめる組み立てになっている。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
  },
};
export default notes;
