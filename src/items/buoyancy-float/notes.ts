/* 浮力で浮く(喫水と揺れ) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/buoyancy-float.glsl|.hlsl・houdini/buoyancy-float/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "箱の 6 割が水面下に沈んだ位置を中心に、揺れが少しずつ小さくなる。比較を切ると密度比 1 になり、このデモでは箱が底まで沈んでいく（実際は密度が水とちょうど同じなら中立で、沈むのは密度比が 1 を超えたとき）。水面の線と箱の沈み具合を見比べる。",
  caution: "喫水が密度比と一致するのは、側面が垂直な箱のとき。形が変わると沈む割合の読み方は変わる。揺れの周期は水面の面積と質量で決まり、ここでは 2.0 秒に合わせてある。波や表面張力は入れていない。",
  tips: [
    "沈む割合 = 密度比。まず静止した喫水を決めると浮き方が読める",
    "揺れは減衰つきのコサイン。減衰が小さいほど長く揺れる",
    "水面の線を強く描くと、沈み具合が数値なしでも伝わる",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "喫水を中心とした減衰振動を閉じた式で返す。比較の off は密度比 1 として底まで沈める演出にする（物理的には中立浮力で、沈下は密度比 1 超の場合）。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "浮く球と水面の点 8 個をインスタンス描画する例。デモでは使っていないので、検証は最小の舞台で描き、時間を進めると絵が変わることを確かめている。",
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
        "Line SOP で 9 点を並べる(浮く球と水面の点の種)",
        "Attribute Wrangle(Run Over: Points)にこのコードを貼り、loop・count・draft・amp をスペアパラメータで出す",
        "Sphere を Copy to Points の左、ラングルを右の入力につなぐ",
      ],
      notes: "Line SOP の 9 点を浮く球と水面の点に割り当てる。build.py は t=0 と t=LOOP で姿が一致し、LOOP/4 で動いていることを確かめる。 verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
  },
};
export default notes;
