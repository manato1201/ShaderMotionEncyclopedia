/* 降る灰 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/ash-falling.glsl|.hlsl・houdini/ash-falling/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor:
    "灰はまっすぐ落ちず、横に揺れながら回転して舞う。大きさと速さにばらつきがあるので、奥の灰は遅く小さく、手前の灰は速く大きく見えて奥行きが出る。残り火だけが暖かい色で明滅する。",
  caution:
    "落下を速くすると雪や雨に見える。灰は 0.43–0.85 m/s の遅さと、薄片らしい回転・横揺れが要る。白くしすぎると雪になるので、灰色で明度を抑える。",
  tips: [
    "落下速度を遅く、横揺れの振幅を大きくすると灰らしくなる",
    "薄片は潰した球や板を回転させると、光の当たり方で明滅して見える",
    "落下回数を整数にしてループの頭と尻で位置を一致させる",
    "残り火のような暖色の点を少し置くと、灰の灰色が引き立つ",
  ],
  methods: {
    three: {
      lang: "ts",
      notes:
        "灰 220 枚の位置と回転を時刻 t の関数として決め、インスタンス描画で置く。on/off は灰の表示で切り替える。残り火の明滅も整数周期。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes:
        "灰の落下と横揺れを頂点シェーダーで再現する例(インスタンス描画)。gl_InstanceID から灰の種を作る。デモ本体は Three.js 側で同じ計算をする。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "灰の落下と横揺れを頂点シェーダーで再現する例(SV_InstanceID で灰を区別する)。GLSL 版と同じ計算。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置き、Orientation を XZ Plane、Size を 6 × 4、Rows 10・Columns 22 にする(220 点 = 灰の数)",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで time・loop・effect_on・fall_speed を出し、time にキーを打つ",
        "各点が灰の中心になるので、Copy to Points で小さな板を置くと舞い落ちる灰になる",
      ],
      notes: "グリッドの各点を灰として落下・横揺れさせ、P(位置)と Cd(灰色)、amount(落下の進み具合)を書く。effect_on を 0 にすると灰は地面に沈んで消える。",
      verified: true,
    },
  },
};
export default notes;
