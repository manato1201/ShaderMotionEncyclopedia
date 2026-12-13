/* 縁から集まる(外側が先に動く) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/edge-in-converge.glsl|.hlsl・houdini/edge-in-converge/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "角に近い外側の物から先に内へ動き、中心の物が最後に少しだけ動いて格子が締まるところを見る。集まったあとの静止が、収束の完了を伝える。",
  caution: "中心の物は移動量がほぼ 0 なので、遅れが最大でも動いて見えない。ここでは高さを 0.55 から 0.18 へ下げる変化も付けているので、最後の 1 個まで動きが読める。広がった状態がループの頭になるので、戻しは広げる動きとして見せる。",
  tips: [
    "遅れは距離の式を 1 から引くだけで逆向きになる",
    "収束の終わりに静止を置くと、集まったことが伝わる",
    "製品の組み立ての見せ方では、部品が外から集まる順番に使える"
],
  methods: {
    three: {
      lang: "ts",
      notes: "遅れ = (1 − 中心からの距離 / 最大距離) × 2.0s。時刻 t と比較の on だけで姿が決まるので、シークしても同じ絵になる。比較の off は遅れを 0 にして全部をそろえる。",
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
        "Grid SOP を Points にして 9 × 7 点を間隔 0.38 で並べる",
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
