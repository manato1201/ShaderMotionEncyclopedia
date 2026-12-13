/* 列の滝(列ごとに落ちて積む) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/column-cascade.glsl|.hlsl・houdini/column-cascade/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "列ごとに約 0.31s ずつずれて落ち始める区切りを見る。列の中では上段が先に止まり、下段が追いついて積み重なる。",
  caution: "落下の途中でブロックどうしが重なって見える場合は、開始位置のずらしが足りないか、列の遅れが短すぎる。終わったあとに全員を戻す区間を入れると、ループの継ぎ目で跳ねない。",
  tips: [
    "列の遅れを主、段の遅れを従にして重み 0.85 と 0.15 に分けると滝らしくなる",
    "色は着地で差し色になり戻すまで残るので、積み上がった場所が追いやすい",
    "戻しは 4.7s から 0.9s で全員同時に行い、列ごとの落下と区別する"
],
  methods: {
    three: {
      lang: "ts",
      notes: "遅れ = (列 / 6 × 0.85 + 上からの段 / 4 × 0.15) × 2.2s。時刻 t と比較の on だけで姿が決まるので、シークしても同じ絵になる。比較の off は遅れを 0 にして全部をそろえる。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "箱を InstancedMesh で 35 個描き、gl_InstanceID から列と行を求めて頂点シェーダーで遅れと姿を決める例。デモでは使っていないので、検証は最小の舞台でインスタンス描画し、時間を進めると絵が変わることを確かめている。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "SV_InstanceID から列と行を求め、GLSL と同じ計算をする。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Grid SOP を Points にして 7 × 5 点を間隔 0.48 で並べる",
        "Attribute Wrangle(Run Over: Points)にこのコードを貼り、loop・start・spread・duration・reset・cols・rows・spacing をスペアパラメータで出す",
        "Box を Copy to Points の左、ラングルを右の入力につなぐ",
        "delay と amount の属性を見ると、遅れの順番と進み具合を数値で確かめられる",
      ],
      notes: "verify:hlsl と verify:houdini で確認した。build.py は cook して delay の幅と amount の変化、コピー個数を assert する作りにしてある。",
      verified: true,
    },
  },
};
export default notes;
