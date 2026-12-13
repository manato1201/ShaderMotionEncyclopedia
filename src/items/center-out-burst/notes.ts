/* 中心から弾ける(距離で遅らせる) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/center-out-burst.glsl|.hlsl・houdini/center-out-burst/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "中心の数個が先に跳ね、輪が広がるように外側が続くところを見る。終わった姿は元の格子を 1.5 倍に広げた形で、中心の印から放射していることが分かる。",
  caution: "外へ広げる倍率を大きくしすぎると、端の物が画面から出てしまう。広がった後の大きさで画角を決め、戻す区間では中心へ吸い込まれるように見せるとループがつながる。",
  tips: [
    "遅れと移動量の両方を距離から作ると、放射の向きが強くなる",
    "中心の物は移動量が小さいので、上への跳ねで主役にする",
    "戻す動きを入れると、弾ける瞬間の勢いが相対的に強く見える"
],
  methods: {
    three: {
      lang: "ts",
      notes: "遅れ = 中心からの距離 / 最大距離 × 2.0s。時刻 t と比較の on だけで姿が決まるので、シークしても同じ絵になる。比較の off は遅れを 0 にして全部をそろえる。",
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
