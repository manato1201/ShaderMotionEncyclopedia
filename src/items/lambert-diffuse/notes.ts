/* ランバート拡散(N·L の基本) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/lambert-diffuse.glsl|.hlsl・houdini/lambert-diffuse/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "マネキンと球で、明るい側から暗い側への移り変わりが滑らかな余弦の山になっている。球では明暗の境目(ターミネーター)が N·L = 0 の大円になり、回転しても光に対して同じ場所に留まる(マネキンでは面ごとに境目が現れる)。",
  caution: "距離による減衰も影も相互反射も含まない。デモでは ambient 0.35 の環境光で裏側を持ち上げているが、それがなければ裏側は真っ黒に落ちる。環境光を足す量で印象が大きく変わるため、足し過ぎると立体感が消える。",
  tips: [
    "π で割るかどうかはエンジンの規約次第。光の強さとセットで決める",
    "法線は補間後に必ず正規化する。長さが縮むと全体が暗くなる",
    "境目を影の側へずらしたいときはラップ照明、粗い面はオーレン・ネイヤーへ進む",
    "色は線形空間で掛ける。表示色のまま掛けると中間が濁る",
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
        "「スペアパラメータを作る」ボタンで cam_pos・light_dir・on・diffuse_strength・ambient を出し、on を 0 / 1 で切り替えて比べる",
      ],
      notes: "build.py は cook して term と Cd の属性ができること、on / off のどちらかで term に幅があること、on = 0 でも cook できることを確かめる組み立てになっている。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
  },
};
export default notes;
