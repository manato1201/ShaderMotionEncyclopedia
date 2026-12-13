/* 布の波打つシート — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/cloth-wave-sheet.glsl|.hlsl・houdini/cloth-wave-sheet/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "市松模様の縦の列が、on では上辺でそろい裾で大きく前後にずれる。off は模様の列がまっすぐのまま板全体が揺れるので、布ではなく看板のように見える。",
  caution: "重みを付けずに全体を波打たせると留め具から外れて見える。振幅が布の幅に対して大きいと自己交差するので、このデモは 0.22 に抑えている。",
  tips: ["重み w は留めた辺からの距離で決める。両端を留めるなら距離の積にすると中央が一番揺れる", "大きな波に細かい波を少し重ねると、布の張りが均一でない感じが出る", "位相に y の項を入れると、波が斜めに伝わって風向きが読める"],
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
        "Geometry の中に Grid(XY・2.2 × 1.5・Rows 49・Columns 73) を置く",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る。「スペアパラメータを作る」ボタンで amount・strength・on を出す",
        "変形前の位置が v@rest、移動量が f@disp に残るので、色や選択に使える。法線が要るときは後ろに Normal SOP(Points)をつなぐ",
      ],
      notes: "シェーダーと同じ deform の計算を VEX で書いたもの。verify:hlsl と verify:houdini で確認した。build.py は amount 0.15・strength 0.22 で最大の移動量が 0.1 を超えることを assert する。",
      verified: true,
    },
  },
};
export default notes;
