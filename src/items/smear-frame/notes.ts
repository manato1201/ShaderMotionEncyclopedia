/* スミアフレーム — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/smear-frame.glsl|.hlsl・houdini/smear-frame/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor:
    "剣が最も速い区間だけ、軌跡が半透明の扇として残る。振り始めと振り終わりでは通常の形に戻るので、速い所と止まる所の対比で勢いが出る。扇の向きがそのまま動きの方向を教えてくれる。",
  caution:
    "スミアを長く出し続けると、ただの半透明の板に見える。角速度が高い区間だけに絞り、濃さも角速度に比例させること。扇の角度は実際の軌跡の範囲に合わせ、広げすぎない。",
  tips: [
    "スミアは角速度が高い区間だけに出す",
    "扇の形は軌跡の始点と終点の角度で決める",
    "濃さは角速度に比例させると自然に消える",
    "剣だけでなく腕や体も少し引き伸ばすと一体感が出る",
  ],
  methods: {
    three: {
      lang: "ts",
      notes:
        "剣の角度カーブと角速度を時刻 t の関数として計算し、スミアの扇の角度範囲と濃さを角速度から決める。on/off はスミアの表示で切り替える。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes:
        "スミアの扇の上の点を頂点シェーダーで置く例(インスタンス描画)。剣の角度カーブは Three.js 版と同じ。デモ本体は Three.js 側で同じ計算をする。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "スミアの扇の上の点を頂点シェーダーで置く例(SV_InstanceID が扇の上の点の番号)。GLSL 版と同じ計算。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置き、Orientation を XY Plane、Size を 2 × 2、Rows 4・Columns 8 にする(32 点 = 扇の上の点)",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで time・loop・effect_on・smear_amount を出し、time にキーを打つ",
        "各点が扇の上の点になるので、Copy to Points で小さな球を置くとスミアの範囲が見える",
      ],
      notes: "グリッドの各点をスミアの扇の上へ移し、P(位置)と Cd(扇の色)、amount(スミアの濃さ)を書く。effect_on を 0 にすると扇は消える。",
      verified: true,
    },
  },
};
export default notes;
