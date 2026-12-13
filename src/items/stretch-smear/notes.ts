/* 伸びの残像(スミア) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/stretch-smear.glsl|.hlsl・houdini/stretch-smear/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "進行方向に沿った縞は、on では伸びに合わせて長く引き延ばされ、後ろ側では形が細く絞られる。周方向の縞の間隔は縦・奥行きの縮小でむしろ詰まる。off は縞の形が変わらず楕円体が移動するだけなので、速さの印象は弱い。",
  caution: "伸ばしすぎると物体が別の形に見える。横 2 倍程度までが目安で、このデモは最大 1.9 倍にしている。残像は静止画では効くが、ゆっくり見せると単なる変形に見える。",
  tips: ["伸びの量は速度に比例させると、加速と減速が形から読める", "後ろ側だけ絞ると、伸びた形に進行方向の手がかりが付く", "縦横を 1/√倍率で縮めると体積が保たれ、膨らんだ印象にならない"],
  methods: {
    three: {
      lang: "ts",
      notes: "ShaderMaterial に GLSL タブのソースをそのまま渡し、uAmount を時間で、uOn を比較の切り替えで動かす。法線は変形後の位置の有限差分で求め直すので、陰影が変形後の形に合う。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "デモが実際に使っているソース。deform 関数が変形の芯で、uOn = 0 が比較の off。模様は変形前の座標で決めるので、形と一緒に動く。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL と同じ計算(霧を含む)を定数バッファと頂点/ピクセルシェーダーで書いたもの。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Sphere(Polygon Mesh・Rows 48・Columns 64・Radius X 0.95・Y/Z 0.425) を置く",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る。「スペアパラメータを作る」ボタンで amount・strength・on を出す",
        "変形前の位置が v@rest、移動量が f@disp に残るので、色や選択に使える。法線が要るときは後ろに Normal SOP(Points)をつなぐ",
      ],
      notes: "シェーダーと同じ deform の計算を VEX で書いたもの。verify:hlsl と verify:houdini で確認した。build.py は amount 1.0・strength 0.9 で最大の移動量が 0.4 を超えることを assert する。",
      verified: true,
    },
  },
};
export default notes;
