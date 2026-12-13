/* ロープの揺れ(先が遅れる) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/rope-swing.glsl|.hlsl・houdini/rope-swing/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "振れの向きが変わる瞬間に、ロープが弓なりにしなり、先の重りが一拍遅れて追いかける。比較を切るとロープは棒になり、しなりが消えて機械的な振れになる。",
  caution: "遅れを大きくしすぎるとロープが波打ってゴムのように見える。ここでは長さ 1.8・周期 4.0 秒で、重力に換算すると約 4.4 と弱めてある。重りが軽いほどしなりは大きく、張力が弱いほど垂れが増える。",
  tips: [
    "区間の角度に位置比例の位相遅れを足すと、しなりが一つの数で調整できる",
    "先端の重りを大きく描くと、遅れの主役がどこか分かる",
    "向きが変わる瞬間にしなりが最大になる。そこを代表コマにすると伝わる",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "ロープを区間に分け、各区間の角度を位相遅れつきのコサインにして積み上げる。比較の off は遅れを 0 にする。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "ロープ上の点 16 個と重りをインスタンス描画し、区間の角度を積み上げて位置を求める例。デモでは使っていないので、検証は最小の舞台で描き、時間を進めると絵が変わることを確かめている。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL 版と同じ計算を SV_InstanceID で行う。 verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Line SOP で 17 点を並べる(ロープ上の点と重りの種)",
        "Attribute Wrangle(Run Over: Points)にこのコードを貼り、loop・count・length・amp・lag をスペアパラメータで出す",
        "Sphere を Copy to Points の左、ラングルを右の入力につなぐ",
      ],
      notes: "Line SOP の 17 点をロープ上の点と重りに割り当てる。build.py は t=0 と t=LOOP で姿が一致し、LOOP/4 で動いていることを確かめる。 verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
  },
};
export default notes;
