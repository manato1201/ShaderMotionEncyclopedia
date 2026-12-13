/* 斜めの掃引(列+行で遅らせる) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/diagonal-sweep-delay.glsl|.hlsl・houdini/diagonal-sweep-delay/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "山の頂上が斜めの帯になって進むところを見る。帯は列・行の両軸に 45 度で進み、角から角まで一定の速さで渡る。",
  caution: "列と行の間隔と重みが同じなら、格子が横長でも前線は 45 度になる。間隔や重みを変えると前線の向きを寄せられるが、角での遅れの最大値も変わるので正規化し直すこと。",
  tips: [
    "遅れは (列 + 行) を最大値で割って 0〜1 にしてから秒数を掛ける",
    "前線を太くしたいときは遅れではなく山の幅を広げる",
    "UI の一覧では左上から右下へ読む順番と合うので、出現の順番に使いやすい"
],
  methods: {
    three: {
      lang: "ts",
      notes: "遅れ = (列 + 行) / (列数 + 行数 − 2) × 2.4s。時刻 t と比較の on だけで姿が決まるので、シークしても同じ絵になる。比較の off は遅れを 0 にして全部をそろえる。",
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
