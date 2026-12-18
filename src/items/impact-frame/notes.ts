/* インパクトフレーム — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/impact-frame.glsl|.hlsl・houdini/impact-frame/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor:
    "拳が岩に触れた瞬間、背景が白く反転し、黒い放射線と破片が止まったまま重なる。静止が解けると破片が落ち、岩にひびが入った状態へ戻るので、衝撃の瞬間だけが切り取られて見える。",
  caution:
    "静止が長すぎると単なる停止に見える。反転は背景と線だけにし、人物の色まで反転させると読みにくくなる。破片は静止中も止め、解けた瞬間に動き出すと効果が増す。",
  tips: [
    "静止は打撃の接触フレームに正確に合わせる",
    "反転と放射線は静止中だけ出すと、通常の絵と切り替わる",
    "破片と衝撃波は静止の終わりから動かすと解放感が出る",
    "予備動作を大きくすると、止まった瞬間の重さが増す",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "デモは three.ts のポーズ関数で時刻から姿勢・カメラを求め、舞台の小道具へ反映するだけ。絵は時間と比較の on/off だけで決まる。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "動きを頂点シェーダーで再現する例。デモでは使わないので、検証ハーネスの箱の列で時間を進めて絵が変わることを確かめる想定。",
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
      notes: "グリッドの各点に Cd(色)と effect(効果の強さ)を書き、必要な項目では @P も動かす。時間の係数は整数周期なので loop 秒で頭と尻が一致する。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
