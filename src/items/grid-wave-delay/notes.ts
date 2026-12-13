/* 格子の波(列ごとに遅らせる) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/grid-wave-delay.glsl|.hlsl・houdini/grid-wave-delay/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "左端の列が先に伸び、山の頂上が列ごとに右へ移っていくところを見る。同じ列の 7 本はそろって動くので、波は点ではなく縦の帯として読める。色も山に合わせて差し色へ寄る。",
  caution: "隣の列との遅れ差が山の幅より大きいと、列ごとに途切れて波に見えない。ここでは列間の遅れ差 0.275s に対して山の幅 1.2s なので、隣同士が重なってつながる。遅れの総量 2.2s は山の幅より大きく、右端が始まる頃には左端は終わっている。",
  tips: [
    "遅れは列番号を 0〜1 に直してから全体の秒数を掛けると、列数が変わっても遅れの総量を同じに保てる(1列あたりの刻みは変わる)",
    "山の形は sin の山にすると、上がり始めと下り終わりがなめらかになる",
    "列だけでなく行にも少し遅れを混ぜると、斜めの波に寄せられる"
],
  methods: {
    three: {
      lang: "ts",
      notes: "遅れ = 列 / (列数 − 1) × 2.2s。時刻 t と比較の on だけで姿が決まるので、シークしても同じ絵になる。比較の off は遅れを 0 にして全部をそろえる。",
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
