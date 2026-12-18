/* マイクロインタラクション — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/micro-interaction.glsl|.hlsl・houdini/micro-interaction/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor:
    "タップの瞬間にハートが一度縮んでから大きく跳ね、赤く色付いて粒子が弾ける。数はタップの瞬間に増える。取り消しのときも同じ跳ね方で灰色に戻るので、状態の変化が目で追える。",
  caution:
    "跳ねが大きすぎたり長すぎたりすると、連打の邪魔になる。反応は 0.5 秒以内に収め、操作の受付自体は瞬時に行うこと。色の変化だけに頼ると、色覚の違いで状態が伝わらない場合がある。",
  tips: [
    "縮む→跳ねる→収まる、のばねの動きが「押した」感じを作る",
    "粒子と波紋は状態変化の瞬間だけに出す",
    "数の変化は少し遅らせると、原因と結果が結び付く",
    "取り消しにも同じ反応を付けると状態が読み取りやすい",
  ],
  methods: {
    three: {
      lang: "ts",
      notes:
        "タップ時刻からのばねの跳ね・粒子の弾け・波紋・数の変化を時刻 t の関数として計算する。on/off は反応の有無で切り替える。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes:
        "弾ける粒子の位置を頂点シェーダーで求める例(インスタンス描画)。タップ時刻とばねの計算は Three.js 版と同じ。デモ本体は Three.js 側で同じ計算をする。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "弾ける粒子の位置を頂点シェーダーで求める例(SV_InstanceID で粒子を区別する)。GLSL 版と同じ計算。 dxc(Linux版 v1.10)でコンパイル確認済み。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置き、Orientation を XY Plane、Size を 1 × 1、Rows 3・Columns 6 にする(18 点 = 粒子)",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで time・loop・effect_on・burst_speed を出し、time にキーを打つ",
        "各点が粒子の中心になるので、Copy to Points で小さな球を置くと弾ける粒子になる",
      ],
      notes: "グリッドの各点を粒子としてハートの位置から弾けさせ、P(位置)と Cd(粒子の色)、amount(弾けの進み具合)を書く。effect_on を 0 にすると粒子は出ない。",
      verified: true,
    },
  },
};
export default notes;
