/* サーチライトの首振り(光の柱が空を掃く) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/sweeping-searchlight.glsl|.hlsl・houdini/sweeping-searchlight/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "塔の上の器具がゆっくり首を振り、半透明の光の柱が柱の列と床をなぞっていく。柱が当たった所だけが白く浮かび、影は光源から放射状に伸びる。off では柱が正面に止まり、中央だけを照らし続ける。",
  caution: "柱の半透明の円錐を強くしすぎると、照らされた物より柱が目立って舞台が白く濁る。円錐は薄く、実際の照明はスポットライトに任せる。首振りの端では cos で減速させると重い器具らしくなる。",
  tips: [
    "向きは az = A·cos(2πt/T) にすると端で減速し、重い器具の首振りに見える",
    "光の柱は加算合成の円錐を薄く重ね、明るさはスポットライト側で作る",
    "照らす先が遠いほど同じ角度でも速く動くので、舞台の奥行きで速度感が変わる",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "首振りの角度は cos の式だけで決まる。光の柱は加算合成の円錐で、スポットライトと同じ向きに回す。off は角度 0(正面固定)。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "的の位置を首振りの角度から決め、円錐と拡散を画素ごとに計算する例（光源位置 (0, 3.1, -3.6)・reach 4.2 で、デモの (0, 3.15, -3.4)・reach 5.2 とは少し違う）。デモでは使っていないので、検証は最小の舞台(箱の列)で描き、時間を進めると絵が変わることを確かめている。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL 版と同じ計算を定数バッファと入口 VSMain / PSMain で書いたもの。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Grid SOP で床を作る(Size 9×3、Rows 31・Columns 91)",
        "Attribute Wrangle(Run Over: Points)にこのコードを貼り、loop・amp_deg・spot_pos・reach・inner・outer・ambient をスペアパラメータで出す",
        "再生すると Cd の明るい円が床の左右を大きく往復する(f@light が明るさ)",
      ],
      notes: "床の点ごとに円錐と拡散を計算する。VEX には smoothstep がないので smooth を使う。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
  },
};
export default notes;
