/* 風の力と抵抗(終端速度) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/wind-force-push.glsl|.hlsl・houdini/wind-force-push/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "車の速さが最初は伸び、頭打ちの形に近づく（このループの観察 2.0s では速さ約 1.40 で、終端速度 2.0 の約 70% まで）。風の筋との相対速度が減っていくのも見る。比較を切ると抵抗がなくなり、同じ時間で遠くまで加速し続ける。",
  caution: "ここでは抵抗を速度に比例させた(線形抵抗)。実際の空気抵抗は速さの二乗に比例することが多く、その場合は式が変わる。風の力も帆の向きと相対風で変わるので、ここは一定としてある。",
  tips: [
    "終端速度は F/c、近づく速さは時定数 m/c で決まる",
    "風の筋を相対速度で流すと、釣り合いに近づく様子が読める",
    "抵抗なしとの比較で、頭打ちの意味がはっきりする",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "線形抵抗の運動方程式の解を閉じた式で返す。比較の off は抵抗係数を 0 にして等加速度にする。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "帆の車と風の筋の点 9 個をインスタンス描画する例。デモでは使っていないので、検証は最小の舞台で描き、時間を進めると絵が変わることを確かめている。",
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
        "Line SOP で 10 点を並べる(車と風の筋の種)",
        "Attribute Wrangle(Run Over: Points)にこのコードを貼り、loop・count・force・mass・drag をスペアパラメータで出す",
        "Sphere を Copy to Points の左、ラングルを右の入力につなぐ",
      ],
      notes: "Line SOP の 10 点を車と風の筋に割り当てる。build.py は t=0 と t=LOOP で姿が一致し、LOOP/4 で動いていることを確かめる。 verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
  },
};
export default notes;
