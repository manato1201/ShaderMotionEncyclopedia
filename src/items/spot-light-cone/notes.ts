/* スポットライトの円錐(内角と外角) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/spot-light-cone.glsl|.hlsl・houdini/spot-light-cone/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "壁に丸い光の円ができ、目標点は壁の (0, 0.95, -1.15) で、マネキンは円錐の軸の近くで照らされる。円の縁は内角から外角にかけて滑らかに落ち、光源が動くと円も一緒にずれる。",
  caution: "角度の比較は cos の値で行い、実装では内角を min(内角, 外角-1°) に丸めて大小の逆転を防いでいる。影がないと円錐は壁の裏側まで抜けて照らしてしまう。",
  tips: [
    "内角と外角の差が縁の柔らかさ(ペナンブラ)を決める",
    "円錐の断面の座標で模様を引いて掛けるとゴボ(模様の投影)になる。このデモには模様は入っていない",
    "距離減衰と組み合わせて、遠くで円が大きく弱くなる様子を作る",
    "影マップは光源から見た透視投影 1 枚で済むので、点光源より安い",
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
        "「スペアパラメータを作る」ボタンで cam_pos・light_dir・on・inner_deg・outer_deg・intensity を出し、on を 0 / 1 で切り替えて比べる",
      ],
      notes: "build.py は cook して term と Cd の属性ができること、on / off のどちらかで term に幅があること、on = 0 でも cook できることを確かめる組み立てになっている。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
  },
};
export default notes;
