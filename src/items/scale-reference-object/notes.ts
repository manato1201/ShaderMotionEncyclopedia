/* 既知の大きさの物を添える — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/scale-reference-object.glsl|.hlsl・houdini/scale-reference-object/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "珊瑚色の人物が扉の横に立つと、扉が人の背丈のちょうど 2 倍あることが分かる。比較を切って人物を消すと、扉は模型の大きさにも読めてしまう。",
  caution: "物差しは比べたい物と同じ奥行きに置く。手前に置くと遠近で大きく見え、実寸の比が狂う。",
  tips: [
    "人物・椅子・扉など、誰もが大きさを知っている物を選ぶ",
    "物差しと対象の足元を同じ地面にそろえると比が読みやすい",
    "製品写真では手や硬貨など、用途に合った物差しを使う",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "位置と色は時刻 t と比較の on だけで決まる式で書いてあるので、シーク・コマ送り・比較でも同じ姿になる。カメラの横揺れ ±0.35 が視差を足す。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "デモでは使っていないので、検証は最小の舞台(ハーネス: boxes)で描き、uTime を進めると絵が変わることを確かめている。往復の位相 cyc を頂点から渡し、フラグメントで奥行きの割合 dt を求めて手がかりを付ける。",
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
      notes: "build.py は line → color → attribwrangle を組んで cook し、cue 属性の範囲と並びを確認する作り。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
  },
};
export default notes;
