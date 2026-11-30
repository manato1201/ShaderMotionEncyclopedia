/* 手持ちの揺れ — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/handheld-shake.glsl|.hlsl・houdini/handheld-shake/snippet.py をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "後ろの水平な光の帯が、ときどきわずかに傾く(ロール)。マネキンと奥の柱の重なり方が少しずつずれるのは位置の揺れで、構図全体がふわりと上下左右に漂うのは向きの揺れ。どれも 1 度・数センチに満たないが、off の三脚と並べると「誰かが持っている」気配の差がはっきり出る。",
  caution: "揺れを大きくしたり周波数を上げたりすると、手持ちではなく振動や地震に見え、長く見ると酔いやすい。寄りの画ほど同じ揺れが大きく見えるので、画角に合わせて量を下げる。ノイズを毎フレームの乱数にすると、シークやコマ送りで絵が変わってしまう。",
  tips: [
    "揺れは位置よりも向き(特にロール)が効く。位置はミリ単位、向きは 1 度未満で十分",
    "周波数は 1〜2 Hz を基本に、倍の周波数を弱く重ねる(fBm)。高い周波数ほど小さく",
    "ノイズの格子を「ループの秒数 × 周波数」で折り返すと、ループの頭と尻がつながる",
    "呼吸のような数秒周期の上下を薄く足すと、静かな場面でも人の気配が残る",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "カメラの位置に揺れを足し、見る点は視線を yaw・pitch だけ回して置き直す。ロールは camera.up を視線のまわりに回して lookAt に渡す。off は amount = 0(三脚)。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "揺れたカメラのビュー行列を頂点シェーダーの中で組む例。ハッシュは Three.js 版と違う式(sin のハッシュ)なので揺れの形は同じではないが、仕組みは同じ。検証の最小の舞台では揺れが見えるように量を大きめの既定値にしている。デモでは使っていない。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL 版と同じ計算。HLSL の fmod は負の数で符号が残るので、折り返しは x − y·floor(x / y) で書く。dxc で vs_6_0 / ps_6_0 としてコンパイルを確認。",
      verified: true,
    },
    houdini: {
      lang: "python",
      steps: [
        "Camera を作り、三脚の位置と向き(tx・ty・tz・rx・ry・rz)を決める",
        "hou.appendSessionModuleSource で周期的な fBm の関数 handheld_fbm を hou.session に足す",
        "6 つのパラメータに Python 式「三脚の値 + 大きさ × hou.session.handheld_fbm(hou.time(), loop, freq, seed)」を入れる(軸ごとにシードを変える)",
      ],
      notes: "hython(Houdini 22.0・24fps)で式を入れ、8 秒ぶんの 193 フレームで、揺れが指定の大きさ以内に収まること・どの軸も止まっていないこと・t = 0 と 8 秒で値が一致することを確かめている(houdini/handheld-shake/build.py)。",
      verified: true,
    },
  },
};
export default notes;
