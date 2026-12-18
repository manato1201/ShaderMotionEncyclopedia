/* 水しぶき — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/splash-droplets.glsl|.hlsl・houdini/splash-droplets/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor:
    "着水直後は膜が冠状に立ち上がり、遅れて水滴が放物線で飛んで落ちる。波紋は水滴より長く残って広がるので、出来事の余韻が水面に残る。石がゆっくり浮き上がって次の落下につながり、ループが途切れない。",
  caution:
    "水滴の初速をそろえすぎると花火のように均一になる。角度・速さ・大きさにばらつきを持たせ、中心ほど速く高く飛ばす。膜(冠)は長く残すとガラスの器に見えるので、0.5 秒ほどで崩す。",
  tips: [
    "水滴は位置 = 初速×時間 − 重力×時間²/2 の弾道だけで十分らしくなる",
    "冠状の膜・水滴・波紋の 3 層を時間差で重ねると着水の衝撃が読める",
    "波紋は半径と透明度を逆に動かす(広がるほど薄く)",
    "石の浮上を入れてループの頭と尻を一致させる(瞬間移動させない)",
  ],
  methods: {
    three: {
      lang: "ts",
      notes:
        "水滴 140 個の弾道・冠状の膜・波紋・石の落下と浮上を、すべて時刻 t の関数として計算する。on/off は水滴・膜・波紋の表示で切り替える。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes:
        "水滴の弾道を頂点シェーダーで再現する例(インスタンス描画)。gl_InstanceID から水滴の種を作り、時間だけで位置を決める。デモ本体は Three.js 側で同じ計算をする。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "水滴の弾道を頂点シェーダーで再現する例(SV_InstanceID で水滴を区別する)。GLSL 版と同じ計算。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置き、Orientation を XZ Plane、Size を 3 × 3、Rows 10・Columns 14 にする(140 点 = 水滴の数)",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで time・loop・effect_on・gravity を出し、time にキーを打つ",
        "各点が水滴の中心になるので、Copy to Points で小さな球を置くと水しぶきになる",
      ],
      notes: "グリッドの各点を水滴として弾道で動かし、P(位置)と Cd(水の色)、amount(水面からの高さ)を書く。effect_on を 0 にすると水滴は水面に沈んで消える。",
      verified: true,
    },
  },
};
export default notes;
