/* コントラスト(S字カーブ) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/contrast-scurve.glsl|.hlsl・houdini/contrast-scurve/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "板の中の階段状の段と球を見る。on では中間の段同士の明るさの差が広がり、暗い段は沈み、明るい段は浮く。いちばん明るい段と暗い段の位置は大きく変わらない。",
  caution: "強くしすぎると暗部の階調が潰れて、影の中の形が見えなくなる。色ごとに掛けると彩度も一緒に上がるので、色が濃くなりすぎたら彩度を下げる。",
  tips: [
    "曲線は smoothstep(0,1,x) との混ぜ具合 strength で決める。0.65 がこのデモの値",
    "中心 pivot 0.50 は固定され、両端 0 と 1 も動かない",
    "暗部だけを持ち上げたいときは、S 字ではなく下側だけを曲げる",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "小さな舞台を 320 × 200 の描画先へ描き、その絵に GLSL タブのシェーダーを掛けた板を枠に吊る。板が描かれる直前(onBeforeRender)に描画先を描き直すので、比較の左右でも同じ時刻の絵になる。表示色へ直してから曲げ、線形へ戻す。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "デモが実際に使っているソース。smoothstep との混ぜ具合で決める。uOn = 0 で元の絵。",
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
        "Geometry の中に Grid を置く(Size 4 × 4・Rows 81・Columns 81)",
        "Attribute Wrangle(Points)で模様の色 Cd を作る(確かめ用の模様は build.py の PATTERN)",
        "もう 1 つ Attribute Wrangle(Points)を置き、模様のノードをつないで、このコードを貼る",
        "「スペアパラメータを作る」ボタンで strength を出す",
      ],
      notes: "verify:hlsl と verify:houdini で確認した。build.py は模様の格子にこのコードを掛け、結果の性質を assert で確かめる想定。",
      verified: true,
    },
  },
};
export default notes;
