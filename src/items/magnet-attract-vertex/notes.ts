/* 磁石への引き寄せ — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/magnet-attract-vertex.glsl|.hlsl・houdini/magnet-attract-vertex/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "色の付いた磁石側の面が、on では尖って磁石へ伸び、反対側の輪郭は丸いまま残る。off は球が丸いままで、磁石との関係が形に現れない。",
  caution: "引き量が磁石までの距離を超えると頂点が磁石を突き抜ける。このデモは先端が磁石の手前で止まる量にしている。重みを二乗すると、先端だけが尖って中ほどは穏やかになる。",
  tips: ["引く向きは頂点から磁石への単位ベクトルにすると、磁石を動かしても追従する", "重みは磁石側の座標で決め、二乗して先端に集中させる", "色を磁石側だけに付けると、力の向きが一目で分かる"],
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
        "Geometry の中に Sphere(Polygon Mesh・Rows 48・Columns 64・Radius 0.7) を置く",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る。「スペアパラメータを作る」ボタンで amount・strength・on を出す",
        "変形前の位置が v@rest、移動量が f@disp に残るので、色や選択に使える。法線が要るときは後ろに Normal SOP(Points)をつなぐ",
      ],
      notes: "シェーダーと同じ deform の計算を VEX で書いたもの。verify:hlsl と verify:houdini で確認した。build.py は amount 1.0・strength 0.55 で最大の移動量が 0.25 を超えることを assert する。",
      verified: true,
    },
  },
};
export default notes;
