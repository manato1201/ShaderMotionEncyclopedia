/* 球面調和のライトプローブ(SH) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/light-probe-spherical.glsl|.hlsl・houdini/light-probe-spherical/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "球の色が、上の青・横の暖色・下の暗い地面色へ滑らかに移り変わる。色の付いた目印が回るのと逆向きに球の色の分布が回る(法線を回して評価しているためで、目印の位置とは一致しない)。",
  caution: "鋭い光源や影の形は 9 係数では表せず、全部ぼんやりした明暗になる。係数の座標系と回転の向きを間違えると、光の来る方向がずれて見える。",
  tips: [
    "拡散の環境光専用と割り切ると費用対効果が高い。鏡面は IBL が担う",
    "プローブを空間に並べて補間すると、場所ごとに違う環境光になる",
    "2 次の項を落とすとさらにぼんやりする。重みで調整できる",
    "負の値が出たらクランプするが、色ずれの原因になるので係数側で抑える",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "ShaderMaterial に GLSL タブのソースをそのまま渡し、光と霧の uniform はデモの舞台と共有している。uOn で比較の off / on を切り替える。係数は環境から投影したものではなく手置きで、基底関数の正規化定数も省略している。",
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
        "「スペアパラメータを作る」ボタンで cam_pos・light_dir・on・exposure・band2・probe_angle を出し、on を 0 / 1 で切り替えて比べる",
      ],
      notes: "build.py は cook して term と Cd の属性ができること、on / off のどちらかで term に幅があること、on = 0 でも cook できることを確かめる組み立てになっている。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
  },
};
export default notes;
