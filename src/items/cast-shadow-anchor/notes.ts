/* 伸びる影が足元を留める — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/cast-shadow-anchor.glsl|.hlsl・houdini/cast-shadow-anchor/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "珊瑚色の球が横へ動きながら上下しても、伸びた影の根元は球の真下の地面を指し続ける。球の真下へ引いた細い線も接地の位置を示す。影がないと比較では、球が奥へ動いたのか浮いたのかが区別できない。",
  caution: "影の伸びる向きは光の向きと一致させる。光と影の向きがずれると、接地の位置ではなく別の場所を指してしまう。",
  tips: [
    "影の根元を物の真下に置くと、影の先が光の向きを示す",
    "物が高いほど影は長く薄くし、根元の濃さは保つ",
    "影の向きを画面の奥行き方向へ寄せると、前後の移動が読みやすい",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "位置と色は時刻 t と比較の on だけで決まる式で書いてあるので、シーク・コマ送り・比較でも同じ姿になる。カメラの横揺れ ±0.35 が視差を足す。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "デモでは使っていないので、検証は最小の舞台(ハーネス: sphere radius=0.36 instances=1)で描き、uTime を進めると絵が変わることを確かめている。往復の位相 cyc を頂点から渡し、フラグメントで奥行きの割合 dt を求めて手がかりを付ける。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL 版と同じ計算を HLSL で書いたもの。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Line SOP で −Z 方向に 7 点を並べる(間隔 1.7、奥へ続く物の列)",
        "Color SOP で珊瑚色を付ける",
        "Attribute Wrangle(Run Over: Points)にこのコードを貼り、cue 属性と Cd の変化を見る",
        "必要なら Copy to Points で球や箱を各点へ置く",
      ],
      notes: "build.py は line → color → attribwrangle を組んで cook し、cue 属性の範囲と Cd の変化を確認する作り。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
  },
};
export default notes;
