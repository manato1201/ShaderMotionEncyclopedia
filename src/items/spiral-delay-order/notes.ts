/* 渦巻きの順番(外周から中心へ) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/spiral-delay-order.glsl|.hlsl・houdini/spiral-delay-order/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "山が外周を回ってから内側の輪へ移り、最後に中心の 1 本が伸びるところを見る。床の差し色の線が、次にどこへ進むかを先に教えてくれる。",
  caution: "順番の計算を間違えると、輪の継ぎ目で飛びができて渦が途切れる。層ごとに辺の長さが 2 ずつ減ることを使って、層の開始番号を全体から引いて求めると崩れにくい。",
  tips: [
    "順番は「層」「層の開始番号」「辺の上の位置」の 3 つに分けて計算する",
    "中心から外へ広げたいときは順番を反転するだけでよい",
    "道筋の線を薄く引くと、動きの予告になって読みやすくなる"
],
  methods: {
    three: {
      lang: "ts",
      notes: "遅れ = 渦巻きの順番 / 48 × 2.6s。時刻 t と比較の on だけで姿が決まるので、シークしても同じ絵になる。比較の off は遅れを 0 にして全部をそろえる。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "箱を InstancedMesh で 49 個描き、gl_InstanceID から列と行を求めて頂点シェーダーで遅れと姿を決める例。デモでは使っていないので、検証は最小の舞台でインスタンス描画し、時間を進めると絵が変わることを確かめている。",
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
        "Grid SOP を Points にして 7 × 7 点を間隔 0.46 で並べる",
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
