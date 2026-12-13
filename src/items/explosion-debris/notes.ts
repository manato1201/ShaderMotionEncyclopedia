/* 爆発の破片(放射と落下) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/explosion-debris.glsl|.hlsl・houdini/explosion-debris/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "破片が放射状に広がりながら、重力で下へ曲がって床に落ちる。水平成分の大きい破片ほど遠くへ、そうでない破片ほど近くに落ちる。比較を切ると破片はまっすぐ放射し続け、重力の曲がりが消える。",
  caution: "空気抵抗を入れると小さい破片ほど早く減速する。ここでは抵抗なしで、床に着いた破片はその場に止まる(跳ね返りなし)。初速の分布を広げすぎると、遠くの破片が画面から出る。",
  tips: [
    "向きと初速は固定シードで決める。毎回同じ爆発になり、調整が効く",
    "回転は着地時刻で止めると、床で回り続ける違和感が消える",
    "中心の閃光は短く。破片の広がりが主役になる",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "破片ごとに固定シードで向きと初速を決め、放物運動の式で位置と回転を返す。比較の off は重力項を落とす。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "破片 42 個をインスタンス描画し、gl_InstanceID からハッシュで向きと初速を作る例。デモでは使っていないので、検証は最小の舞台で描き、時間を進めると絵が変わることを確かめている。",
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
        "Line SOP で 42 点を並べる(破片の種)",
        "Attribute Wrangle(Run Over: Points)にこのコードを貼り、loop・count・gravity をスペアパラメータで出す",
        "Sphere を Copy to Points の左、ラングルを右の入力につなぐ",
      ],
      notes: "Line SOP の 42 点を破片に割り当てる。build.py は t=0 と t=LOOP で姿が一致し、LOOP/4 で動いていることを確かめる。 verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
  },
};
export default notes;
