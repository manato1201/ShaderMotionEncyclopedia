/* グーローシェーディング(頂点で光を計算) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/gouraud-vertex-lighting.glsl|.hlsl・houdini/gouraud-vertex-lighting/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "ハイライトの山が頂点の位置に張り付き、面をまたぐと直線的に色がつながる。回転して山が面の内側に入ると、画素ごとの off では残る山が on では弱くなったり消えたりする。",
  caution: "鋭いハイライトほど頂点の粗さに負ける。影の境目や法線マップの細部も頂点の密度までしか出ないので、形を細かくするほど利点が薄れる。",
  tips: [
    "頂点の密度とハイライトの鋭さの釣り合いを先に決める",
    "法線を補間して画素で計算する方式(フォンシェーディング)との違いを押さえる",
    "Houdini側の点ごとの計算はこの頂点計算に近いが、on は鏡面の有無だけを切り替え、画素ごとの off にはならない",
    "面の内側の色は重心座標の補間。山の位置は頂点に引きずられる",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "ShaderMaterial に GLSL タブのソースをそのまま渡し、光と霧の uniform はデモの舞台と共有している。uOn で比較の off / on を切り替える。ただし環境光は on 側が定数0.12、off 側が空と地面のグラデーション×0.3で、明るさの差の一部は補間の差ではない。",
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
        "「スペアパラメータを作る」ボタンで cam_pos・light_dir・on・shininess・spec_strength を出し、on を 0 / 1 で切り替えて比べる",
      ],
      notes: "build.py は cook して term と Cd の属性ができること、on / off のどちらかで term に幅があること、on = 0 でも cook できることを確かめる組み立てになっている。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
  },
};
export default notes;
