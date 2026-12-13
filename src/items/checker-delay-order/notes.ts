/* 市松の順番(2色で交互に遅らせる) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/checker-delay-order.glsl|.hlsl・houdini/checker-delay-order/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "明るいタイルが先に浮き、暗いタイルが遅れて浮く入れ替わりを見る。隣り合うタイルは必ず反対の色なので、浮いている場所が市松のまま移動して見える。",
  caution: "ここでは差 1.6s が山の幅 1.3s より大きいので、明るい側が終わってから 0.3s 空いて暗い側が始まり、2 色は重ならない。重なりと順番を両方読ませたいときは、差を山の幅の半分から 8 割ほどに置く。",
  tips: [
    "偶奇は (列 + 行) % 2 で決まるので、色と遅れを同じ式から作れる",
    "3 色に増やすなら (列 + 2×行) % 3 のように剰余を変える",
    "タイルの色の差が弱いと順番が読めないので、明暗を先に決める"
],
  methods: {
    three: {
      lang: "ts",
      notes: "遅れ = ((列 + 行) % 2) × 1.6s。時刻 t と比較の on だけで姿が決まるので、シークしても同じ絵になる。比較の off は遅れを 0 にして全部をそろえる。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "箱を InstancedMesh で 48 個描き、gl_InstanceID から列と行を求めて頂点シェーダーで遅れと姿を決める例。デモでは使っていないので、検証は最小の舞台でインスタンス描画し、時間を進めると絵が変わることを確かめている。",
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
        "Grid SOP を Points にして 8 × 6 点を間隔 0.44 で並べる",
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
