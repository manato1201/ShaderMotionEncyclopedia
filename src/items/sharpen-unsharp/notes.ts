/* アンシャープマスク(輪郭の強調) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/sharpen-unsharp.glsl|.hlsl・houdini/sharpen-unsharp/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "枠の板の皿の同心円と花瓶の模様、本の小口の線を見る。on では明るい側がより明るく、暗い側がより暗くなって縁が立つ。off は同じ絵でも縁が眠く見える。縞の本数自体は増えていない点にも注目する。",
  caution: "強くしすぎると縁の両側に白と黒の帯(ハロー)が出て、絵が硬く見える。ノイズの多い絵では粒も一緒に強調される。ぼかしの半径を大きくすると、細部ではなく大きな明暗の境目が強調される。",
  tips: [
    "detail = 元 − ぼかし、出力 = 元 + amount × detail。amount 1.6・半径 2 px がこのデモの値",
    "ぼかしは 3×3 の重み(中心 4・辺 2・角 1、合計 16)で、半径は読む間隔で決める",
    "出力サイズへ縮小した後に軽く掛けるのが基本。圧縮前に強く掛けると、圧縮の粗や粒まで目立つことがある",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "小さな舞台を 320 × 200 の描画先へ描き、その絵に GLSL タブのシェーダーを掛けた板を枠に吊る。板が描かれる直前(onBeforeRender)に描画先を描き直すので、比較の左右でも同じ時刻の絵になる。線形 HDR のまま計算するので、明るい縁の強調も色が転ばない。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "デモが実際に使っているソース。3×3 の重み付きぼかしとの差を足す。uOn = 0 で元の絵。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL と同じ計算を、全画面の三角形(SV_VertexID から作る)で描く形で書いた。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置く(Size 4 × 4・Rows 161・Columns 161)",
        "Attribute Wrangle(Points)で模様の色 Cd を作る(確かめ用の模様は build.py の PATTERN)",
        "もう 1 つ Attribute Wrangle(Points)を置き、入力 0 と 1 の両方に模様のノードをつないで、このコードを貼る",
        "「スペアパラメータを作る」ボタンで amount・step を出す",
      ],
      notes: "verify:hlsl と verify:houdini で確認した。build.py は模様の格子にこのコードを掛け、結果の性質を assert で確かめる想定。",
      verified: true,
    },
  },
};
export default notes;
