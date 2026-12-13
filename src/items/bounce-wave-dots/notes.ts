/* 跳ねる波(点が列ごとに跳ぶ) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/bounce-wave-dots.glsl|.hlsl・houdini/bounce-wave-dots/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "跳ねている列の山が左から右へ移るところを見る。放物線なので頂上付近ではゆっくり、床の近くでは速く動き、重さのある跳ねに見える。",
  caution: "山の形に sin を使うと床での速度が緩やかになって浮遊感が出る。放物線 4u(1−u) は両端で速度が最大になり、跳ねらしさが出る。伸びは速度の大きさに合わせると自然になる。",
  tips: [
    "高さは 4u(1−u) の放物線で、u は跳ね始めからの割合",
    "伸びは速度 |1 − 2u| に比例させると、速いところで伸びる",
    "行を増やすときは行間隔を列間隔より広げると奥行きが読める"
],
  methods: {
    three: {
      lang: "ts",
      notes: "遅れ = 列 / 10 × 2.0s、高さ = 0.85 × 4u(1 − u)。時刻 t と比較の on だけで姿が決まるので、シークしても同じ絵になる。比較の off は遅れを 0 にして全部をそろえる。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "球を InstancedMesh で 44 個描き、gl_InstanceID から列と行を求めて頂点シェーダーで遅れと姿を決める例。デモでは使っていないので、検証は最小の舞台でインスタンス描画し、時間を進めると絵が変わることを確かめている。",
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
        "Grid SOP を Points にして 11 × 4 点を間隔 0.36 で並べる(行間隔はコードで 0.48 に置き直す)",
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
