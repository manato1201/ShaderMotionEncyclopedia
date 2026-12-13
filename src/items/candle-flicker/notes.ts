/* ろうそくの揺れる明かり — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/candle-flicker.glsl|.hlsl・houdini/candle-flicker/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor:
    "炎そのものより、後ろの柱と壁の明るさを見ると分かりやすい。強さが 84〜116% のあいだを行き来し、炎の傾きと伸びも位相をずらして付いてくる。一定の光の off と比べると、揺れは「明るさ」だけでなく影の濃さにも出ている。",
  caution:
    "揺れを大きくしすぎると、ろうそくではなく故障した電球に見える。強さの振れ幅は ±16% 程度に抑え、速い成分ほど小さくするのが目安。周期が整数でない正弦を混ぜると、ループの頭と尻で明るさが跳ぶので、回数は整数で選ぶ(周期 = ループ秒数 ÷ 回数)。",
  tips: [
    "正弦を 3 本重ねる。遅くて大きい成分に、速くて小さい成分を足すと不規則に見える",
    "周期はループに整数回入る数(ここでは 3・7・13 回)にすると、頭と尻がぴったりつながる",
    "強さ・傾き・伸びで位相をずらす。全部が同時に最大になると機械的に見える",
    "光源の位置も傾きに合わせて少し動かすと、壁の影まで揺れて見える",
  ],
  methods: {
    three: {
      lang: "ts",
      notes:
        "強さ・傾き・伸びは candleFlicker(t, on) の式だけで決まる。デモはその値を PointLight の強さ、炎の回転と縦の伸縮、発光の強さに掛けているだけ。off は強さ 1・傾き 0・伸び 1 の一定の光。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes:
        "同じ揺らぎ式で点光源の強さと位置を決め、箱の列を照らす例。デモでは使っていないので、検証は最小の舞台(箱の列)で描き、時間を進めると明るさが変わることを確かめている。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes:
        "GLSL 版と同じ計算を HLSL で書いたもの。dxc(vs_6_0 / ps_6_0)でコンパイルを確認した(警告もエラー扱い)。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Line SOP で X 方向に 9 点を並べる(高さ 1.0・間隔は合計 3.2)",
        "Attribute Wrangle(Run Over: Points)にこのコードを貼り、loop をスペアパラメータで出す",
        "Cd と intensity・lean・stretch 属性が付く。再生すると明るさが揺れる",
      ],
      notes:
        "hython(Houdini 22.0)で組んで cook し、build.py の確認を通した。build.py は cook して、t=0 と t=6(ループの頭と尻)で値が一致すること、強さが 0.84〜1.16 の範囲で実際に振れることを確かめる形にしてある。",
      verified: true,
    },
  },
};
export default notes;
