/* 摩擦で止まる(滑走距離) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/friction-slide.glsl|.hlsl・houdini/friction-slide/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "速度の矢印が一定の割合で縮み、旗の位置でぴたりと止まる。比較を切ると同じ初速でも遠くまで滑り続け、このループの観察時間（1.6s）内では止まらず速さ約 1.08 が残る。距離が初速の二乗で伸びる点に注意する。",
  caution: "ここでは g = 5 と弱めてある。静止摩擦は動摩擦より大きいことが多く、止まった後に同じ力では動き出さない。速度に比例する抵抗(空気など)は減速度が一定にならず、式が変わる。",
  tips: [
    "減速度は μ·g で一定。速度は直線に減り、距離は二乗の式になる",
    "止まる位置に旗を立てると、予測と結果を比べられる",
    "初速を 2 倍にすると距離は 4 倍。ブレーキの演出はこの二乗が効く",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "減速度 μ·g の等減速運動を閉じた式で返す。比較の off は摩擦係数を 0.09 に落とすだけ（止まるまで 4.0s・距離 3.6 だが、ループ内では 1.6s 分だけ見せる）。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "滑る球と距離の目印をインスタンス描画する例。デモでは使っていないので、検証は最小の舞台で描き、時間を進めると絵が変わることを確かめている。",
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
        "Line SOP で 5 点を並べる(滑る球と目印の種)",
        "Attribute Wrangle(Run Over: Points)にこのコードを貼り、loop・count・speed・mu・gravity をスペアパラメータで出す",
        "Sphere を Copy to Points の左、ラングルを右の入力につなぐ",
      ],
      notes: "Line SOP の 5 点を滑る球と目印に割り当てる。build.py は t=0 と t=LOOP で姿が一致し、LOOP/4 で動いていることを確かめる。 verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
  },
};
export default notes;
