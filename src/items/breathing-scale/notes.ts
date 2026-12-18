/* キャラクターの呼吸待機(胸の膨らみ) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/breathing-scale.glsl|.hlsl・houdini/breathing-scale/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "胸の横幅と肩の高さを見る。右の半透明ゴーストは逆位相(呼気)の姿勢で、左の吸気姿勢と並べて差を見る。onでは足元と頭の大きさは変わらず胸だけが膨らむ。offでは頭も脚も同じ割合で大きくなり、足が床から浮き沈みする。",
  caution: "膨らみを大きくすると風船のように見えて呼吸から離れる。胸の横1割程度、周期は数秒に1呼吸が目安。",
  tips: ["胸・肩・頭で位相を少しずらすと体全体の呼吸らしくなる", "腕の揺れを呼吸に同期させると待機らしくなる"],
  methods: {
    three: {
      lang: "ts",
      notes: "人物の胸メッシュだけを横に膨らませ、肩(腕の付け根)と頭を小さく上下させる。offでは人物全体を一様に拡縮して比べる。デモの半透明ゴーストは逆位相で同じ計算を再生した表示上の残像で、計算自体は変わらない。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "球の横膨らみを表す deform 関数の計算例。uOn = 0 が比較の off。模様は変形前の座標で決めるので、形と一緒に動く。",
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
