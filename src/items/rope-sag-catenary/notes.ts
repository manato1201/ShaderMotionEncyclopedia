/* ロープのたるみ — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/rope-sag-catenary.glsl|.hlsl・houdini/rope-sag-catenary/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "縞模様の間隔が、on では中央の垂れに沿って曲がり、両端の高さは変わらない。ただし横幅を最大 4% 縮めるので、両端は支柱から少し内側へ寄る。off はほぼ直線で、重さが掛かっていないように見える。",
  caution: "本物の懸垂線は cosh の式だが、このデモは中央 1・両端 0 の多項式で近似している。たるみが大きいとロープの長さが伸びて見えるので、垂れは長さの 2 割程度までが目安。",
  tips: ["曲線は両端で 0、中央で 1 になる形を先に決め、垂れ量を掛ける形にすると調整しやすい", "たるむときに横幅を少し縮めると、長さが保たれている感じになる", "支柱の高さを変える場合は、両端の y を補間してから垂れを引く"],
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
        "Geometry の中に Grid(XY・3.0 × 0.14・Rows 5・Columns 97)。ロープの帯の代わり を置く",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る。「スペアパラメータを作る」ボタンで amount・strength・on を出す",
        "変形前の位置が v@rest、移動量が f@disp に残るので、色や選択に使える。法線が要るときは後ろに Normal SOP(Points)をつなぐ",
      ],
      notes: "シェーダーと同じ deform の計算を VEX で書いたもの。verify:hlsl と verify:houdini で確認した。build.py は amount 1.0・strength 0.5 で最大の移動量が 0.3 を超えることを assert する。",
      verified: true,
    },
  },
};
export default notes;
