/* 崩れる壁(遅れの伝播) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/crumbling-wall.glsl|.hlsl・houdini/crumbling-wall/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "左下の衝撃点から崩れの波が右上へ走り、れんがが順に倒れて落ちる。比較を切ると全てのれんがが一斉に落ち、波の伝播が消える。落ちたれんがが瓦礫の山になるのも見る。",
  caution: "本物の崩壊はれんが同士の衝突と摩擦で決まり、ここは遅れと落下だけを式で写したもの。遅れを距離に比例させるのが要点で、伝播の速さを変えると崩れの性格が変わる。瓦礫の山の高さは見た目で決めている。",
  tips: [
    "遅れ = 衝撃点からの距離 / 伝播速度。この一式で崩壊の波が作れる",
    "倒れる回転を落下に重ねると、れんがらしくなる",
    "瓦礫は着地位置を散らすと山らしく見える",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "れんがごとに衝撃点からの距離で遅れを決め、倒れと落下を閉じた式で返す。比較の off は遅れを 0 にする。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "れんが 40 個をインスタンス描画し、gl_InstanceID から列と行を求めて遅れを付ける例。デモでは使っていないので、検証は最小の舞台で描き、時間を進めると絵が変わることを確かめている。",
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
        "Line SOP で 40 点を並べる(8×5 のれんがの種)",
        "Attribute Wrangle(Run Over: Points)にこのコードを貼り、loop・count・speed・gravity をスペアパラメータで出す",
        "Sphere を Copy to Points の左、ラングルを右の入力につなぐ",
      ],
      notes: "Line SOP の 40 点をれんがに割り当てる。build.py は t=0 と t=LOOP で姿が一致し、LOOP/4 で動いていることを確かめる。 verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
  },
};
export default notes;
