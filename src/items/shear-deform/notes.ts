/* せん断の変形 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/shear-deform.glsl|.hlsl・houdini/shear-deform/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "on では斜めの帯模様ごと、上の部分ほど横へずれて塔が斜めの柱になる。上下の面は水平のまま残る。off は塔の形が変わらず台座の上を滑るだけなので、根元が台座から外れていく点を見比べるとよい。",
  caution: "ずれ量が大きいと側面が引き伸ばされて模様も斜めに伸びる。文字に使う場合は読みやすさが落ちるので、頂上のずれは高さの半分程度までに抑えるのが無難。",
  tips: ["x += k·y の一行で済む。k を時間で動かすと、風に押されて戻るような往復になる", "根元を固定したいときは y を台の上からの高さにする。中ほど固定なら y から高さの半分を引く", "曲げと組み合わせると、斜めに倒れながらしなる形になる"],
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
      notes: "シェーダーと同じ deform の計算を VEX で書いたもの。verify:hlsl と verify:houdini で確認した。build.py は amount 1.0・strength 0.55 で最大の移動量が 0.6 を超えることを assert する。",
      verified: true,
    },
  },
};
export default notes;
