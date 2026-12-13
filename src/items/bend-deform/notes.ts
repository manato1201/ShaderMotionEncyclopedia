/* 曲げの変形 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/bend-deform.glsl|.hlsl・houdini/bend-deform/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "横の帯が、on では塔と一緒に弧を描き、根元の帯は水平のまま頂上側ほど傾く。off は帯の間隔も傾きもそろったまま塔全体が傾くだけで、しなりは生まれない。",
  caution: "曲率は半径 R = 1/k で効くので、k を大きくしすぎると頂上が根元を越えて巻き込み、面同士が重なる。高さ方向の分割が粗いと弧が折れ線になるため、この塔は高さを 64 分割している。",
  tips: ["角度は ky、位置は中心 (R, 0) の円弧上に置く式にすると、弧の長さがほぼ保たれて伸び縮みが目立たない", "k の符号を変えると反対側へ曲がる。sin で往復させると左右へしなる動きになる", "法線は変形後の位置を有限差分で求め直すと、曲がった面の陰影が形に合う"],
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
        "Geometry の中に Grid(XY・0.7 × 2.2・Rows 65・Columns 21・Center Y 1.1)。塔の側面の代わり を置く",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る。「スペアパラメータを作る」ボタンで amount・strength・on を出す",
        "変形前の位置が v@rest、移動量が f@disp に残るので、色や選択に使える。法線が要るときは後ろに Normal SOP(Points)をつなぐ",
      ],
      notes: "シェーダーと同じ deform の計算を VEX で書いたもの。verify:hlsl と verify:houdini で確認した。build.py は amount 1.0・strength 0.42 で最大の移動量が 0.4 を超えることを assert する。",
      verified: true,
    },
  },
};
export default notes;
