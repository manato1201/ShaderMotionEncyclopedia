/* ミンナートの縁の暗さ(月の縁) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/minnaert-limb-darkening.glsl|.hlsl・houdini/minnaert-limb-darkening/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "大きな球の輪郭に近いほど、光が当たっている側でも明るさが落ちていく。ランバートの off では縁まで明るさが残るので、円盤として見たときの平らさの違いが分かる。",
  caution: "k が 1 より小さいと (N·V) の指数が負になり、縁で値が発散する。実装では N·V の下限0.05と term の上限1.6で抑えるが、その分だけ縁に不自然な帯が出ることがある。",
  tips: [
    "k = 0.5 付近は、光と視線がほぼ同方向の満月では (N·L)/(N·V) の比がほぼ1になり、円盤全体がほぼ一様な明るさになる(このデモの光の向きではそうならない)",
    "太陽のような恒星の周縁減光は波長でも変わる。色ごとに k を変えると寄せられる",
    "フレネルのリム光とは逆向きの効果。混ぜるときは強さの配分に注意する",
    "粉っぽい・ざらついた球体の質感付けにも使える",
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
        "「スペアパラメータを作る」ボタンで cam_pos・light_dir・on・k_value・ambient を出し、on を 0 / 1 で切り替えて比べる",
      ],
      notes: "build.py は cook して term と Cd の属性ができること、on / off のどちらかで term に幅があること、on = 0 でも cook できることを確かめる組み立てになっている。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
  },
};
export default notes;
