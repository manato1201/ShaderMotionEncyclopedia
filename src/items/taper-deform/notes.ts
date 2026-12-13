/* 先細りの変形 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/taper-deform.glsl|.hlsl・houdini/taper-deform/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "on では根元の幅が変わらず、市松模様の縦の間隔はそのままに上へ行くほど塔が細くなる。off は根元まで含めて全体が同じ倍率で細くなるので、台座との接地面も縮んで見える。",
  caution: "倍率を 0 に近づけると頂上が一点に潰れて法線が不安定になる。このデモは頂上でも 0.35 倍を残している。断面の中心が軸からずれている形では、軸の位置を決めてから倍率を掛けること。",
  tips: ["倍率は高さの割合 h = y/高さ の一次式にすると、すぼまり方が素直に読める", "h を h の二乗に替えると根元側は太いまま先だけ急に細くなり、角や牙の形に近づく", "倍率が負にならないよう、強さは 1 未満に抑える"],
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
      notes: "シェーダーと同じ deform の計算を VEX で書いたもの。verify:hlsl と verify:houdini で確認した。build.py は amount 1.0・strength 0.65 で最大の移動量が 0.15 を超えることを assert する。",
      verified: true,
    },
  },
};
export default notes;
