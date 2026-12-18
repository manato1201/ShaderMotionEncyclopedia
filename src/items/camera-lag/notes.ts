/* カメラの遅延追従 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/camera-lag.glsl|.hlsl・houdini/camera-lag/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor:
    "被写体が右へ走り出すと、撮影枠の中でも右へ寄り、カメラが遅れて追いつく。半透明の残像3体が少し前の位置に残り、遅れの軌跡が見える。折り返しでは被写体が先に止まって戻り始め、カメラが後から向きを変える。このずれが速さと重さの手がかりになる。",
  caution:
    "遅れが大きすぎると被写体が画面から出てしまう。振幅を少し小さく(0.8 前後)して、ずれの最大値が画面の余白に収まるようにすること。遅れは時間のずれとして入れると調整しやすい。",
  tips: [
    "カメラ位置 = 被写体位置を遅らせて弱めたもの、と考える",
    "位相の遅れと振幅比の 2 つで柔らかさを調整できる",
    "背景の柱など奥行きの手がかりがあると遅れが読み取りやすい",
    "実務ではばね(スプリング)で追従させると同じ効果になる",
  ],
  methods: {
    three: {
      lang: "ts",
      notes:
        "被写体の往復と、位相を遅らせ振幅を弱めたカメラ位置を時刻 t の関数として計算する。on では0.35秒刻みの残像3体と撮影枠の四隅を重ねて遅れを見せ、off では消して剛体の追従だけにする。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes:
        "背景の柱を頂点シェーダーでずらす例(インスタンス描画)。カメラの遅れの計算は Three.js 版と同じで、柱の見かけの位置に反映する。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "背景の柱を頂点シェーダーでずらす例(SV_InstanceID が柱の番号)。GLSL 版と同じ計算。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置き、Orientation を XY Plane、Size を 12 × 1、Rows 2・Columns 9 にする(18 点 = 柱)",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで time・loop・effect_on・lag_phase を出し、time にキーを打つ",
        "各点が柱の位置になるので、Copy to Points で柱のモデルを置くと背景の流れが見える",
      ],
      notes: "グリッドの各点を背景の柱としてカメラの遅れぶんずらし、P(位置)と Cd(柱の色)、amount(被写体とカメラのずれ)を書く。effect_on を 0 にすると剛体の追従になる。",
      verified: true,
    },
  },
};
export default notes;
