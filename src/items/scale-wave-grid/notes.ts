/* 大きさの波(中心から膨らむ) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/scale-wave-grid.glsl|.hlsl・houdini/scale-wave-grid/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "大きな球の輪が中心から外へ広がるところを見る。球どうしの隙間が山の場所でだけ狭くなるので、波の前線が隙間の変化としても読める。",
  caution: "倍率を上げすぎると隣の球と重なって格子が読めなくなる。半径 0.16、間隔 0.42 なら倍率 1.5 では直径 0.48 で間隔 0.42 を上回り、隣とわずかに重なる。床にめり込まないよう、中心の高さも倍率に合わせる。",
  tips: [
    "大きさだけの波は平面上の位置を変えないので、図解や一覧の強調に使いやすい",
    "山の幅を広げると輪が太くなり、ゆったりした波になる",
    "色を山に合わせると、大きさと色の二重の手がかりになる"
],
  methods: {
    three: {
      lang: "ts",
      notes: "遅れ = 中心からの距離 / 最大距離 × 2.2s、倍率 = 0.55 + 0.95 × 山。時刻 t と比較の on だけで姿が決まるので、シークしても同じ絵になる。比較の off は遅れを 0 にして全部をそろえる。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "球を InstancedMesh で 63 個描き、gl_InstanceID から列と行を求めて頂点シェーダーで遅れと姿を決める例。デモでは使っていないので、検証は最小の舞台でインスタンス描画し、時間を進めると絵が変わることを確かめている。",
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
        "Sphere を Copy to Points の左、ラングルを右の入力につなぐ",
        "delay と amount の属性を見ると、遅れの順番と進み具合を数値で確かめられる",
      ],
      notes: "verify:hlsl と verify:houdini で確認した。build.py は cook して delay の幅と amount の変化、コピー個数を assert する作りにしてある。",
      verified: true,
    },
  },
};
export default notes;
