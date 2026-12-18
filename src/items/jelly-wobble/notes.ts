/* ゼリーの揺れ — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/jelly-wobble.glsl|.hlsl・houdini/jelly-wobble/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "横の帯の間隔が、on では潰れるたびに詰まり、ゼリーの幅が広がる。off は帯の間隔が変わらず全体が上下するだけなので、柔らかさは伝わらない。",
  caution: "中心を固定して潰すと底が浮き、逆に伸び切ると底が床を突き抜ける。このデモは中心 0.92・半径 0.85 で、伸び切った底は約 −0.20 まで下がる。接地させたい場合は底を基準に拡縮すること。震えの周期が速すぎると硬い振動に見えるため、3 秒で 1 往復に抑えた。",
  tips: ["縦の倍率 sy に対して横を 1/√sy に近づけると体積が保たれ、量感が変わらない", "赤道だけ膨らませる項を足すと、単なる拡縮ではなく中身が寄る感じになる", "衝撃の直後は大きく、だんだん収まるよう振幅を減衰させると着地の反応らしくなる"],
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
      notes: "シェーダーと同じ deform の計算を VEX で書いたもの。verify:hlsl と verify:houdini で確認した。build.py は amount 1.0・strength 0.32 で最大の移動量が 0.12 を超えることを assert する。",
      verified: true,
    },
  },
};
export default notes;
