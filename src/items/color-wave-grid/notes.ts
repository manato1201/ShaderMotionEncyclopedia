/* 色の波(発光が掃いていく) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/color-wave-grid.glsl|.hlsl・houdini/color-wave-grid/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "差し色に光る帯が左から右へ進み、帯の中では手前の行がわずかに遅れるところを見る。タイルの浮き上がりは 0.12 だけにして、主役は色のままにしている。",
  caution: "発光を強くしすぎるとタイルの境目が消えて、格子ではなく一枚の光に見える。色の変化と一緒に小さな高さの変化を付けると、色が見えにくい環境でも順番が伝わる。",
  tips: [
    "遅れに列と行の重みを付けると、帯の傾きを調整できる",
    "色だけの波は、形を変えたくない一覧やキーボードの表示に合う",
    "発光は山の二乗にすると、頂上だけが強く光って帯が締まる"
],
  methods: {
    three: {
      lang: "ts",
      notes: "遅れ = (列 / 8 × 0.75 + 行 / 6 × 0.25) × 2.4s。時刻 t と比較の on だけで姿が決まるので、シークしても同じ絵になる。比較の off は遅れを 0 にして全部をそろえる。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "箱を InstancedMesh で 63 個描き、gl_InstanceID から列と行を求めて頂点シェーダーで遅れと姿を決める例。デモでは使っていないので、検証は最小の舞台でインスタンス描画し、時間を進めると絵が変わることを確かめている。",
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
        "Grid SOP を Points にして 9 × 7 点を間隔 0.42 で並べる",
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
