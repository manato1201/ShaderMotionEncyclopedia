/* 放物運動(投げた物の軌跡) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/projectile-motion.glsl|.hlsl・houdini/projectile-motion/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "軌跡の点の水平間隔はそろっているのに、垂直の間隔は頂点で詰まり、落ち際で広がる。比較を切ると球は投げた向きへまっすぐ進み、放物線との差がそのまま重力の仕事になる。",
  caution: "空気抵抗を入れると軌跡は左右非対称になり、到達距離は式より短くなる。ここでは g = 4.9 と弱めて飛行を約 1.00 秒に伸ばしてある。角度 45° が最大到達なのは、発射と着地の高さが同じときだけ。",
  tips: [
    "水平と垂直を分けて考える。水平は等速、垂直は自由落下に初速を足したもの",
    "到達距離は v0²·sin(2θ)/g。角度を変えるより初速を上げる方が二乗で効く",
    "軌跡の点を等時間で打つと、頂点でゆっくり、落ち際で速いことが読める",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "水平・垂直を分けた閉じた式で位置と速度を返す。比較の off は重力項を落として直進させる。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "主役の球と軌跡の点 12 個をインスタンス描画する例。デモでは使っていないので、検証は最小の舞台で描き、時間を進めると絵が変わることを確かめている。",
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
        "Line SOP で 13 点を並べる(主役 1 個と軌跡の点 12 個の種)",
        "Attribute Wrangle(Run Over: Points)にこのコードを貼り、loop・count・speed・angle・gravity をスペアパラメータで出す",
        "Sphere を Copy to Points の左、ラングルを右の入力につなぐ",
      ],
      notes: "Line SOP の 13 点を主役と軌跡の点に割り当てる。build.py は t=0 と t=LOOP で姿が一致し、LOOP/4 で動いていることを確かめる。 verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
  },
};
export default notes;
