/* ノイズ変位 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/noise-displacement.glsl|.hlsl・houdini/noise-displacement/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "市松模様が、on では凹凸に沿って歪み、山と谷が表面を移動していく。off は模様が球面にきれいに貼られたまま止まる。輪郭のうねりが一番分かりやすい。",
  caution: "頂点の間隔より細かい波は拾えず、面が粗く折れる。この球は 72 × 52 分割で波長に余裕を持たせている。変位が大きいと自己交差するので、強さは半径の 2 割程度までが目安。",
  tips: ["波は向きの違う正弦を 3〜4 本重ねると、格子状の規則性が目立たなくなる", "変位は法線方向にだけ出すと、球の体積感を保ったまま凹凸だけが付く", "位相を止めれば岩や小惑星、進めれば溶ける塊や雲のような動きになる"],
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
        "Geometry の中に Sphere(Polygon Mesh・Rows 48・Columns 64・Radius 0.85) を置く",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る。「スペアパラメータを作る」ボタンで amount・strength・on を出す",
        "変形前の位置が v@rest、移動量が f@disp に残るので、色や選択に使える。法線が要るときは後ろに Normal SOP(Points)をつなぐ",
      ],
      notes: "シェーダーと同じ deform の計算を VEX で書いたもの。verify:hlsl と verify:houdini で確認した。build.py は amount 0.25・strength 0.16 で最大の移動量が 0.06 を超えることを assert する。",
      verified: true,
    },
  },
};
export default notes;
