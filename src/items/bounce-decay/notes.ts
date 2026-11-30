/* 弾んで止まる(反発係数) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/bounce-decay.glsl|.hlsl・houdini/bounce-decay/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "1 回目の弾みは横の輪の 2 段目(h0 の約 38%)まで、2 回目は 3 段目まで、と頂点が輪の高さを順にたどって低くなる。弾む間隔も詰まっていき、最後は細かく震えるように止まる。off では毎回いちばん上の輪まで戻り、同じ間隔で弾み続ける。",
  caution: "反発係数をそのまま高さに掛けると、弾みが速く小さくなりすぎる(高さは e² 倍、速さが e 倍)。弾みの回数は理論上は無限なので、空中の時間がコマの長さより短くなった所で打ち切る。ここでは 1 ミリ秒未満で止めている。床の高さ(台座の天面)と球の半径を足し忘れると、めり込んで見える。",
  tips: [
    "跳ね返る速さを e 倍 → 頂点の高さは e² 倍、空中の時間は e 倍",
    "最初の落下の時間 t0 = √(2h0/g)。弾みの時間の合計 t0 · (1 + 2e/(1 − e)) が止まる時刻",
    "時刻から区間を引き算で探すので、シーク・逆再生でも同じ位置になる(物理演算は不要)",
    "ゴムまり 0.8 前後、木の玉 0.5〜0.6、重い物は 0.3 以下を目安に。着地につぶれを足すとさらに柔らかくなる(つぶれと伸びの項目)",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "デモは dropLoop(t, d) の高さを球の位置に足しているだけ。中身の bounceAt は、時刻から何回目の弾みかを等比数列の引き算で決め、その区間の放物線で高さを返す。off は反発係数 1 の同じ式。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "同じ区間探しを頂点シェーダーのループで書き、gl_InstanceID ごとに e を 0.4〜0.9 に変えて並べる例。デモでは使っていないので、検証は最小の舞台で球を 4 個インスタンス描画し、時間を進めると絵が変わることを確かめている。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL 版と同じ計算を HLSL で書いたもの(ループは [loop] で展開させない)。dxc で vs_6_0 / ps_6_0 としてコンパイルを確認。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Line SOP で X 方向に 4 点を並べる",
        "Attribute Wrangle(Run Over: Points)にこのコードを貼り、height・gravity・start・e_min・e_step をスペアパラメータで出す",
        "Sphere を Copy to Points の左、ラングルを右の入力につなぐ",
        "bounce 属性(何回目の弾みか。止まったら −1)で、着地の瞬間に音や粒を出す目印にできる",
      ],
      notes: "hython(Houdini 22.0)で組み、e 0.45 / 0.6 / 0.75 / 0.9 のそれぞれで 1〜3 回目の頂点の時刻に高さが h0·e^(2n) と一致すること、止まる時刻 t0·(1 + 2e/(1 − e)) のあとは高さ 0・bounce −1 になることを確かめている(houdini/bounce-decay/build.py)。",
      verified: true,
    },
  },
};
export default notes;
