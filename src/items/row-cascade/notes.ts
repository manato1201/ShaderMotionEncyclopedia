/* 行の滝(行ごとに落ちて積む) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/row-cascade.glsl|.hlsl・houdini/row-cascade/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "上の行が帯になって降り、次にその下の行が続くところを見る。列の滝と比べると、視線は横に長く流れ、積み上がりは水平の層として読める。",
  caution: "行の遅れだけにすると帯が硬く見えるので、列方向に小さな遅れを混ぜる。ただし混ぜすぎると斜めの掃引と区別がつかなくなるので、従の重みは 0.15 程度に抑える。",
  tips: [
    "主の方向の重みを 0.85、従を 0.15 にすると方向がはっきりする",
    "読む順番に合わせるなら上から下、左から右が自然",
    "列の滝と行の滝は遅れの式の入れ替えだけで作れる"
],
  methods: {
    three: {
      lang: "ts",
      notes: "遅れ = (上からの行 / 4 × 0.85 + 列 / 6 × 0.15) × 2.2s。時刻 t と比較の on だけで姿が決まるので、シークしても同じ絵になる。比較の off は遅れを 0 にして全部をそろえる。",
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
