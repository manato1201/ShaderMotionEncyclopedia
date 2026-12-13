/* 粗い面の拡散(オーレン・ネイヤー) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/oren-nayar-diffuse.glsl|.hlsl・houdini/oren-nayar-diffuse/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "球と結び目では、A=0.74 の分だけ光に正対する所はランバートよりやや暗く、視線と光の方位が揃う斜めの所で B の項が持ち上げる。揺れに合わせてその明るさが動くのが視線依存の証拠になる。なお実装は cosφ を0で切り、βを1.45 radで頭打ちにし、term を1.4で頭打ちにする簡略化入り。",
  caution: "σ を大きくし過ぎると陰影が平らになり、形が読みにくくなる。式は近似なので、σ が 1 を超えるような極端な粗さではエネルギー保存から外れていく。",
  tips: [
    "σ = 0 でランバートに戻ることを確認すると、式の組み間違いに気づける",
    "粘土・布・粉・月面のような、つやのない粗い素材に向く",
    "視線に依存するので、カメラを動かしたときに境目が泳がないか確かめる",
    "鏡面の GGX と組み合わせると、粗い素材全体の質感が揃う",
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
        "「スペアパラメータを作る」ボタンで cam_pos・light_dir・on・sigma・ambient を出し、on を 0 / 1 で切り替えて比べる",
      ],
      notes: "build.py は cook して term と Cd の属性ができること、on / off のどちらかで term に幅があること、on = 0 でも cook できることを確かめる組み立てになっている。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
  },
};
export default notes;
