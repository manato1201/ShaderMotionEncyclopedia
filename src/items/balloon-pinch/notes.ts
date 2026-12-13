/* 風船のつまみ — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/balloon-pinch.glsl|.hlsl・houdini/balloon-pinch/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "縦縞が、on では下の一点へ集まり、球の下半分が細く引き上げられる。off は縞の集まり方が変わらず全体が縮むだけなので、つままれている感じは出ない。",
  caution: "絞りを 1 に近づけると断面が消えて法線が不安定になる。このデモは最大でも 0.22 倍を残している。重みの範囲が広すぎると球全体が痩せるので、下側だけに絞ること。",
  tips: ["重みは極からの距離で決め、二乗するとつまんだ点の近くで急に細くなる", "絞ると同時に上へ引くと、膜が引かれている方向が読める", "縞や格子の模様があると、集まり方が目で追える"],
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
        "Geometry の中に Sphere(Polygon Mesh・Rows 48・Columns 64・Radius X/Z 0.85・Y 0.918) を置く",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る。「スペアパラメータを作る」ボタンで amount・strength・on を出す",
        "変形前の位置が v@rest、移動量が f@disp に残るので、色や選択に使える。法線が要るときは後ろに Normal SOP(Points)をつなぐ",
      ],
      notes: "シェーダーと同じ deform の計算を VEX で書いたもの。verify:hlsl と verify:houdini で確認した。build.py は amount 1.0・strength 0.78 で最大の移動量が 0.15 を超えることを assert する。",
      verified: true,
    },
  },
};
export default notes;
