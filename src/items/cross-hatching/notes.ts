/* クロスハッチング — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/cross-hatching.glsl|.hlsl・houdini/cross-hatching/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor:
    "明るい所は紙の白のまま、少し暗い所に 1 方向の斜線、もっと暗い所に交差する斜線、最も暗い所に横線が加わる。光が動くと線の領域が物の表面を移動し、ペンで描き直しているように見える。",
  caution:
    "線を物の uv で引くと、表面に印刷された模様に見える。ペン画らしくするには画面座標で引くこと。段階の境目が硬すぎると等高線になるので、境目近くで線を細くしてなじませる。",
  tips: [
    "明るさを 3–4 段階に分け、段階ごとに線の方向を増やす",
    "線は画面座標で引くと紙に描いた感じになる",
    "境目では線の太さを絞って、段階の移り変わりを柔らかくする",
    "紙の色とインクの色を決めると、物の色より画材の印象が勝つ",
  ],
  methods: {
    three: {
      lang: "ts",
      notes:
        "ShaderMaterial に GLSL タブのソースをそのまま渡し、uOn と光の向き(uLightDir)を切り替える。静物の各物に同じ材質の色違いを貼る。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes:
        "デモが実際に使うソース。法線と光から明るさを求め、画面座標の斜線 3 方向を段階で重ねる。uOn = 0 ではなめらかな陰影になる。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL 版と同じ計算。画面座標は SV_Position の画素位置から取る。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置き、Orientation を XY Plane、Size を 4 × 3、Rows 60・Columns 80 にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで time・loop・effect_on・line_freq を出し、time にキーを打つ",
        "Cd を発光(エミッション)に回すと、斜線の段階の付き方を板の上で確かめられる",
      ],
      notes: "グリッドの各点に Cd(紙とインクの色)と amount(インクの濃さ)を書く。明るさは斜めのグラデーションで代用し、effect_on を 0 にすると滑らかな明暗になる。",
      verified: true,
    },
  },
};
export default notes;
