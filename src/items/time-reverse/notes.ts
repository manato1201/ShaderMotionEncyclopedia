/* タイムリバース — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/time-reverse.glsl|.hlsl・houdini/time-reverse/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";
const notes: ItemNotes = {
  lookFor: "右の半透明ゴースト塔が完成形を示し、左に散らばった破片が残像を引いて弧の軌跡を塔へ飛び戻る。ボールも元の位置へ転がり戻る。off ではゴースト・残像・軌跡が消え、崩れたまま止まって最後に瞬時に戻る。",
  caution: "逆行は単に逆再生するだけだが、音や粒子まで逆にしないと違和感が出る。止まる区間を入れると、順行と逆行の切り替わりが読み取れる。重力の緩急が裏返るのが逆行らしさの芯。",
  tips: [
    "場面の時刻 s を1つの変数にまとめ、順行・停止・逆行で s を動かす",
    "切り替わりの前後に短い停止を入れる",
    "破片や粒子も同じ s で決めると全部が一緒に巻き戻る",
  ],
  methods: {
    three: { lang: "ts", notes: "場面時刻 s を順行 3 秒・停止 1 秒・逆行 3 秒・停止 1 秒で動かし、ブロック 12 個(6段の塔)とボールの位置を s だけから決める。on では完成形ゴースト塔・各ブロックの残像・戻る軌跡を重ねる。off では逆行せず最後に瞬時に戻る。", verified: true },
    glsl: { lang: "glsl", notes: "主役の箱を頂点シェーダーで同じ時間の式で動かす簡略版。デモ本体の人物や物の動きは TypeScript 側の同じ状態関数で決める。", verified: true },
    hlsl: { lang: "hlsl", notes: "GLSL 版と同じ計算を、定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。", verified: true },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置き、Orientation を XY Plane、Size を 4 × 2.25、Rows 45・Columns 80 にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで time・loop・amount・on を出し、time にキーを打つ",
        "Cd を色として表示し、value で効果の強さの分布を確かめる",
      ],
      notes: "グリッドの各点を同じ時間の式でずらし、状態の色を Cd、明るさを value に書く。on を 0 にすると比較の off の動きになる。",
      verified: true,
    },
  },
};
export default notes;
