/* 点光源の距離減衰(逆二乗) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/point-light-falloff.glsl|.hlsl・houdini/point-light-falloff/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "光る球が左右に動くにつれて、壁の明るい溜まりと 3 つの球の照らされ方が一緒に移動する。光源に近い球ほど強く、遠い側は急に暗くなるのが逆二乗の効き方になる。",
  caution: "距離が 0 に近づくと値が発散するので、実装では分母に +0.04 の下駄を入れて上限を抑えている(光源の半径による抑制は入れていない)。物理的な強さの単位と露出を合わせないと、全体が白飛びしたり沈んだりする。",
  tips: [
    "届く範囲で打ち切る窓関数を掛けると、遠くの計算を省ける",
    "光源に半径を持たせると、近づいたときの白飛びが和らぐ",
    "距離 2 倍で 1/4 を目安に、光源の強さと露出を決める",
    "影を落とす点光源はキューブマップ 6 面分が要るので費用が高い",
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
        "「スペアパラメータを作る」ボタンで cam_pos・light_dir・on・intensity・ambient を出し、on を 0 / 1 で切り替えて比べる",
      ],
      notes: "build.py は cook して term と Cd の属性ができること、on / off のどちらかで term に幅があること、on = 0 でも cook できることを確かめる組み立てになっている。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
  },
};
export default notes;
