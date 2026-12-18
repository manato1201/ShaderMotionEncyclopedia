/* スピードライン — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/speed-lines.glsl|.hlsl・houdini/speed-lines/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor:
    "人物の周りだけ線が放射状に伸びて後ろへ流れ、中心の人物は比較的くっきり見える。背景の街灯も速く過ぎるので、静止した画面でも疾走している速度が伝わる。",
  caution:
    "線を画面全体に均一に置くと人物が埋もれる。中心付近は空けて、線は周辺に寄せる。線の速度と背景の流れが合わないと、どちらかが浮いて見える。",
  tips: [
    "線は中心から放射状に、長さと速度をばらすと自然になる",
    "背景の流れ速度を線とそろえると速度感が一体になる",
    "人物の歩調と上下動を速くすると線なしでも疾走に見える",
    "線の不透明度を速度で変えると加速・減速が表せる",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "デモは three.ts のポーズ関数で時刻から姿勢・カメラを求め、舞台の小道具へ反映するだけ。絵は時間と比較の on/off だけで決まる。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "放射状の線と背景の柱を頂点シェーダーで流す例。デモ本体は Three.js 側で同じ疾走の場面を組む。",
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
      notes: "グリッドの各点を奥行き方向へ引き伸ばし、時間で後方へ流す。effect に引き伸ばし率を書く。on を 0 にすると線のない状態になる。",
      verified: true,
    },
  },
};
export default notes;
