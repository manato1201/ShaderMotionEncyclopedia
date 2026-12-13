/* 波打つバーの列 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/wave-bars.glsl|.hlsl・houdini/wave-bars/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "バーの頭の目印を目で追うと、山が左から右へ一定の速さで進んでいく。ただし 1 本ずつ見れば上下しているだけで、横には 1 本も動いていない。比較を off にすると山は消え、列全体が一斉に伸び縮みするだけになる。",
  caution: "位相差が大きすぎると隣同士のつながりが読めなくなり、波ではなくばらばらの上下に見える。目安は波長 8〜12 本(位相差 30〜45°)。また周期を短くしすぎると山の移動が速くなりすぎて、進む向きすら分からなくなる。",
  tips: [
    "高さは h = 1.1 + 0.75·sin(2π·t/4 − i·2π/10)。位相差を本数 i に比例させることが全部で、乱数も遅延の管理も要らない",
    "山の速さは「波長 ÷ 周期」。波長 10 本・周期 4 秒なら 2.5 本/s。速く見せたいときは周期を短くするより波長を伸ばす方が、上下の忙しさが増えない",
    "進む向きは位相の符号で決まる。−i·位相差で右へ、+i·位相差で左へ進む",
    "頭に目印や色の濃淡を付けると、波の形が一目で読める。高さそのものより頭の位置の列が効く",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "デモは applyWaveBars(bars, caps, WAVE_BARS, t, on) を呼ぶだけ。バーは高さ 1・底 y=0 の箱で、scale.y に高さを入れる。on = false では位相差を 0 にして全本そろえる。型検査と数式の確認に加え、verify:render でデモの描画も確認した。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "頂点シェーダーで、バーの原点の x から位相を求めて高さを伸ばす例。デモでは使っていないので、検証は最小の舞台(箱の列)で描き、時間を進めると絵が変わることを確かめている。高さ 1・底 y=0 のバーを前提にする。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL 版と同じ計算を HLSL で書いたもの。dxc(vs_6_0 / ps_6_0)でコンパイルを確認した(警告もエラー扱い)。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Grid SOP を cols 21・rows 1・size 6.4 × 0 にして、間隔 0.32 の点の列を作る",
        "Attribute Wrangle(Run Over: Points)に snippet.vex を貼り、time・loop・phase_step・base_height・amplitude のスペアパラメータを作る",
        "Box SOP(size 0.2 × 1 × 0.2)を Copy to Points の 1 番目、ラングルを 2 番目につなぐ。@scale の y が高さになり、点の y を高さ/2 にして底を床にそろえる",
      ],
      notes: "hython(Houdini 22.0)で組んで cook し、build.py の確認を通した。build.py は time を 0 / 1 / 2 / 4 と変えて高さの列が式どおりか、4 秒で元に戻るかを確かめる作りにしてある。",
      verified: true,
    },
  },
};
export default notes;
