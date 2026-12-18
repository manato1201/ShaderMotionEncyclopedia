/* 滑空 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/gliding.glsl|.hlsl・houdini/gliding/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor:
    "大きく広げたマントが風を受けて膨らみ、腕を横へ伸ばした体が左右へゆっくり傾く。雲と屋根・木が下を流れ、脇を風の筋が後ろへ抜ける速さで前進と高度が分かる。落下の off と比べると高度の減り方がずっと緩い。",
  caution:
    "マントが硬い板に見えないよう、縁を波打たせて風の流れを作る。背景の流れと体の傾きが合わないと、滑空ではなく吊られているように見える。バンクは進路の曲がりと同期させる。",
  tips: [
    "高度は sin の緩い上下にし、落下し続けないことで滑空らしくなる",
    "マントの縁の波は時間の整数周期でループさせる",
    "背景を一定速度で流し、体のバンクで進路の変化を見せる",
    "腕を広げ脚を伸ばすと、落下のばたつきと区別できる",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "デモは three.ts のポーズ関数で時刻から姿勢・カメラを求め、舞台の小道具へ反映するだけ。絵は時間と比較の on/off だけで決まる。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "マントを広げた滑空と背景の流れを頂点シェーダーで再現する例。デモ本体は Three.js 側で同じ場面を組む。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL 版と同じ計算を、定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置き、Orientation を XY Plane、Size を 8 × 4.5、Rows 45・Columns 80 にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで time・loop・amount・on を出し、time にキーを打つ",
        "Cd が色、effect が効果の強さ。on を 0 にすると比較の off の状態になる",
      ],
      notes: "グリッド全体をバンク角(滑空 ±0.31rad・落下 ±0.12rad)で回し、高度の上下も加える。effect にバンク角を書く。on を 0 にすると翼を畳んだ落下の傾きになる。",
      verified: true,
    },
  },
};
export default notes;
