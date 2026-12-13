/* 呼吸の拡縮 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/breathing-scale.glsl|.hlsl・houdini/breathing-scale/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "赤道の帯の直径が、on では縦の寸法より大きく変わる。off は縦横が同じ割合で変わるので、赤道の帯の太さも直径と同じ割合で変わる点が違う。",
  caution: "膨らみを大きくすると風船のように見えて呼吸から離れる。横 1 割・縦 3 分程度が目安。周期が速いと喘いで見えるので、このデモは 6 秒で 1 呼吸にしている。",
  tips: ["a は余弦の往復にすると、膨らみ切る瞬間と縮み切る瞬間で速度が 0 になり、急に止まって見えない", "横と縦の倍率に差を付けるのが要点。一様な拡縮は大きさの変化にしか読めない", "頭や肩など部位ごとに位相を少しずらすと、体全体の呼吸らしくなる"],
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
      notes: "シェーダーと同じ deform の計算を VEX で書いたもの。verify:hlsl と verify:houdini で確認した。build.py は amount 1.0・strength 0.1 で最大の移動量が 0.04 を超えることを assert する。",
      verified: true,
    },
  },
};
export default notes;
