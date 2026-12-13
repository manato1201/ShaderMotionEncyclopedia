/* 鎖の揺れ(輪ごとの遅れ) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/chain-swing-links.glsl|.hlsl・houdini/chain-swing-links/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "波が鎖を下へ走り、先端が大きく遅れてうねる。輪の向きが交互に変わるので、波の伝わり方が立体的に読める。比較を切ると鎖は棒になり、うねりが消える。",
  caution: "遅れを大きくしすぎると鎖が輪のように丸まって見える。ここでは輪 14 個・遅れ 0.22 rad で、先端の合計が 2.86 rad になる。実際の鎖は輪同士の接触で遅れが変わるので、これは見た目の近似。",
  tips: [
    "輪ごとの遅れは小さく、合計で効かせる。0.2 rad 前後が目安",
    "輪の向きを交互に 90° 変えると鎖らしくなる",
    "先端の輪を差し色にすると、遅れの主役が分かる",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "輪ごとの角度を位相遅れつきのコサインにして積み上げ、各輪の位置と向きを返す。比較の off は遅れを 0 にする。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "輪の中心 14 個をインスタンス描画し、角度を積み上げて位置を求める例。デモでは使っていないので、検証は最小の舞台で描き、時間を進めると絵が変わることを確かめている。",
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
        "Line SOP で 14 点を並べる(輪の中心の種)",
        "Attribute Wrangle(Run Over: Points)にこのコードを貼り、loop・count・amp・lag・step をスペアパラメータで出す",
        "Sphere を Copy to Points の左、ラングルを右の入力につなぐ",
      ],
      notes: "Line SOP の 14 点を輪の中心に割り当てる。build.py は t=0 と t=LOOP で姿が一致し、LOOP/4 で動いていることを確かめる。 verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
  },
};
export default notes;
