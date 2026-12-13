/* 弾むたびに低くなる — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/bounce-energy.glsl|.hlsl・houdini/bounce-energy/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor:
    "横の目盛りの印と比べると、最高点が 1.80 → 0.93 → 0.48 → 0.25 と毎回ほぼ半分ずつ低くなり、弾む間隔も短くなっていく。やがて床で静止し、5.2秒から6.0秒にかけて元の高さまで持ち上げられて循環する。同じ高さで弾み続ける off と比べると、勢いの失われ方が目盛りで読める。",
  caution:
    "高さが e 倍ではなく e の2乗倍で落ちる点に注意する。反発係数は速さの比なので、高さはその2乗で効く。弾みは無限に細かくなるため、16回で打ち切って静止させている。持ち上げの区間は循環のための演出で、物理の式ではない。",
  tips: [
    "最高点 Hk = H0·e^(2k)、飛行時間は 2·√(2Hk/g)。高さと間隔を同じ式から出すと、低い弾みほど速く刻む感じが自然に出る",
    "放物線は「跳ね上がりの速さ √(2gHk) で上がり、重力で落ちる」形で書くと、最高点と着地が式どおりに合う",
    "着地の瞬間だけ少し潰すと柔らかさが出る。ここでは高さ0.05以下で縦0.82倍まで潰している",
    "e を1に近づけると長く弾み続け、0.5以下では2、3回でほぼ止まる。弾み方の目安は e 1つで表せる(実際の e は当たる相手や速さでも変わる)",
  ],
  methods: {
    three: {
      lang: "ts",
      notes:
        "高さは bounceState(t, on) が { height, bounce, apex } で返す。on は最初の落下のあと飛行時間を積算して何回目の弾みかを決め、16回で静止、5.2–6.0秒で元の高さへ持ち上げる。off は周期1.2秒の放物線で毎回1.8まで弾む。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes:
        "球1個を描き、頂点シェーダーの for ループで飛行時間を積算して同じ高さ式を解く例。デモでは使っていないので、検証は最小の舞台で描き、時間を進めると絵が変わることを確かめている。",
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
        "Line SOP で点を1個置く",
        "Attribute Wrangle(Run Over: Points)にこのコードを貼り、restitution・height0・gravity・loop・lift_start・radius をスペアパラメータで出す",
        "Sphere(半径0.22)を Copy to Points の左、ラングルを右の入力につなぐ",
      ],
      notes:
        "hython(Houdini 22.0)で組んで cook し、build.py の確認を通した。build.py は最高点が e の2乗倍ずつ下がること、静止と持ち上げを経てループの頭と尻で高さが一致することを cook して確かめる形にしてある。",
      verified: true,
    },
  },
};
export default notes;
