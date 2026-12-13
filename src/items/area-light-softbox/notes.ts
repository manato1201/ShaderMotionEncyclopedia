/* 面光源(ソフトボックス)の柔らかい光 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/area-light-softbox.glsl|.hlsl・houdini/area-light-softbox/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "3つの球のハイライトが点ではなく、面の形を映したように横へ伸びる。ソフトボックスが動くと伸びた光も一緒に滑り、点光源の off では丸い点に戻る。ただしシェーダーの矩形は軸平行で、見えているパネルの回転や、幅スライダーで変えた幅はパネルの大きさには反映されない。",
  caution: "これは最も近い点と立体角による近似で、本来の積分(LTC など)より縁の扱いが粗い。面の向きは lp.z(矩形が被写体の手前にあって -z 向きに光を出す前提で、光の進む向き -lp と面の向き -z の内積)だけで見ており、パネルの回転は計算に入っていない。",
  tips: [
    "面の大きさと距離の比が柔らかさを決める。大きく近いほど柔らかい",
    "ハイライトの形に光源の形が映るので、製品撮影では面の形そのものが絵になる",
    "帯状のハイライトは金属や車のボディの質感付けに効く",
    "影の柔らかさは別途、影側のサンプリングで作る",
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
        "「スペアパラメータを作る」ボタンで cam_pos・light_dir・on・width・intensity を出し、on を 0 / 1 で切り替えて比べる",
      ],
      notes: "build.py は cook して term と Cd の属性ができること、on / off のどちらかで term に幅があること、on = 0 でも cook できることを確かめる組み立てになっている。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
  },
};
export default notes;
