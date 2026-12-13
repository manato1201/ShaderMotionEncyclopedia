/* 正弦の波紋 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/sine-ripple-vertex.glsl|.hlsl・houdini/sine-ripple-vertex/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "色の輪は板に固定されたまま、山の輪だけが外へ広がり、縁に近づくほど上下の動きが小さくなる。off は輪の模様だけが平らな板に残るので、模様と形のどちらが動いているか見分けられる。",
  caution: "波長に対して分割が粗いと輪が角ばる。この板は 80 × 56 分割で、波長約 0.7 に対して十分細かい。振幅を大きくすると面が裏返って見える場所が出る。",
  tips: ["位相は距離 r と時間の差で書くと、輪が外へ伝わる向きが一目で分かる", "振幅に exp(−0.55r) を掛けると、板の縁で波が唐突に切れない", "中心をずらしたり波を 2 つ重ねたりすると、雨粒が落ちた水面らしくなる"],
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
        "Geometry の中に Grid(XZ・2.6 × 1.8・Rows 57・Columns 81) を置く",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る。「スペアパラメータを作る」ボタンで amount・strength・on を出す",
        "変形前の位置が v@rest、移動量が f@disp に残るので、色や選択に使える。法線が要るときは後ろに Normal SOP(Points)をつなぐ",
      ],
      notes: "シェーダーと同じ deform の計算を VEX で書いたもの。verify:hlsl と verify:houdini で確認した。build.py は amount 0.1・strength 0.1 で最大の移動量が 0.04 を超えることを assert する。",
      verified: true,
    },
  },
};
export default notes;
