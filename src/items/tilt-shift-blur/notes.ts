/* チルトシフト(ミニチュア風ぼかし) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/tilt-shift-blur.glsl|.hlsl・houdini/tilt-shift-blur/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "板の中の小さな家並みを見る。on では中央の横帯の家だけがくっきりし、手前と奥の家はぼける。off では全部が同じ鮮明さで、模型感が弱い。帯の位置が模型の焦点に当たる。",
  caution: "本物の被写界深度は距離で決まるので、背の高い建物が帯をまたぐと不自然にぼける。帯を狭くしすぎると、見せたい物までぼけてしまう。色を鮮やかにすると模型感が強まるが、やりすぎると玩具の絵になる。",
  tips: [
    "ぼけの強さは smoothstep(band, band+0.25, |uv.y − focusY|) で決める。band 0.16 がこのデモの値",
    "ぼかしはガウスの 5×5 で、読む間隔を強さに比例させる(間隔は最大 4 px、読む範囲は ±8 px)",
    "焦点の帯は主役の高さに合わせ、上下のぼけは対称でなくてもよい",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "小さな舞台を 320 × 200 の描画先へ描き、その絵に GLSL タブのシェーダーを掛けた板を枠に吊る。板が描かれる直前(onBeforeRender)に描画先を描き直すので、比較の左右でも同じ時刻の絵になる。線形 HDR のままぼかす。帯の位置は uv.y で決める。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "デモが実際に使っているソース。帯からの距離でぼけの強さを決める。uOn = 0 で元の絵。",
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
        "「スペアパラメータを作る」ボタンで focus_z・band・step を出す",
      ],
      notes: "verify:hlsl と verify:houdini で確認した。Houdini 版は横方向だけの 1 次元ぼかしで、GLSL の 5×5 とは違う。build.py は模様の格子にこのコードを掛け、結果の性質を assert で確かめる想定。",
      verified: true,
    },
  },
};
export default notes;
