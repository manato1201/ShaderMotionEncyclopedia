/* 自由落下(加速しながら落ちる) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/gravity-drop.glsl|.hlsl・houdini/gravity-drop/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "残像の輪の間隔が、上では詰まり下では広がる。比較を切ると間隔がそろい、同じ 1.0 秒で落ちても「重さ」が消える。HUD の速さが 0 から 3.2 へ直線に増えるのと、距離が二乗で伸びるのを見比べる。",
  caution: "ここでは落下を読みやすくするため g = 3.2 と弱めてある。地球の 9.8 なら同じ 1.6 は約 0.57 秒で落ち、着地の速さは約 5.6 になる。空気抵抗を入れると速さは終端速度へ近づき、二乗の式からずれる。",
  tips: [
    "距離は τ²、速さは τ に比例する。残像の間隔を等時間で刻むと加速が図として読める",
    "落下時間を決めたいときは g = 2h / T² と逆算すると、見せたい尺に合わせられる",
    "着地の直前だけ速いので、つぶれや音などの反応は着地の瞬間に集中させる",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "時刻 τ の高さと速さを閉じた式で返す。比較の off は同じ高さを同じ 1.0 秒で等速に落ちる式に差し替えるだけ。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "主役の球と残像 8 個をインスタンス描画し、gl_InstanceID で残像の時刻をずらす例。デモでは使っていないので、検証は最小の舞台で描き、時間を進めると絵が変わることを確かめている。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL 版と同じ計算を SV_InstanceID で行う。 verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Line SOP で 9 点を並べる(主役 1 個と残像 8 個の種)",
        "Attribute Wrangle(Run Over: Points)にこのコードを貼り、loop・count・height・gravity をスペアパラメータで出す",
        "Sphere を Copy to Points の左、ラングルを右の入力につなぐ",
      ],
      notes: "Line SOP の 9 点を主役と残像に割り当て、@Time から高さを求める。build.py は t=0 と t=LOOP で姿が一致し、LOOP/4 で動いていることを確かめる。 verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
  },
};
export default notes;
