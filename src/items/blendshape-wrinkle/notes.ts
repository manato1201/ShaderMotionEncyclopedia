/* ブレンドシェイプのしわ — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/blendshape-wrinkle.glsl|.hlsl・houdini/blendshape-wrinkle/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "色の付いた額の帯の中で、on では横の溝が影を作り、重みが上がるほど溝が深くなる。off は帯の色だけが残り表面は滑らかなので、模様ではなく形の変化だと分かる。",
  caution: "目標の形との差が大きいと補間の途中で面が痩せて見える。しわのような細かい差は、頂点の間隔より溝を広く取ること。この球は 72 × 52 分割で溝の波長に余裕がある。",
  tips: ["ブレンドシェイプは差分ベクトルに重みを掛けて足す形にすると、複数の表情を重ねられる", "影響範囲は帯状のマスクで切ると、顔の他の部分が一緒に歪まない", "重みは 0〜1 の外へ少しはみ出させると、誇張した表情も作れる"],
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
      notes: "シェーダーと同じ deform の計算を VEX で書いたもの。verify:hlsl と verify:houdini で確認した。build.py は amount 1.0・strength 0.09 で最大の移動量が 0.035 を超えることを assert する。",
      verified: true,
    },
  },
};
export default notes;
