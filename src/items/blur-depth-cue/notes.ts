/* ぼけで焦点面からの距離を読む — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/blur-depth-cue.glsl|.hlsl・houdini/blur-depth-cue/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "焦点の合った球だけが輪郭くっきりと立ち、前後の球は淡い輪をまとってぼける。焦点が奥へ移るにつれて、くっきりする球が一列ずつ奥へ渡り、後半は手前へ戻ってくる。",
  caution: "ぼけは前後のどちらへ離れたかまでは教えてくれない。大きさや重なりなど、向きを決める手がかりと組み合わせる必要がある。",
  tips: [
    "ぼけ量は焦点面からの距離に比例させると、面の前後が均等に読める",
    "ぼけた物は輪郭だけでなく明暗の差も落とすと自然になる",
    "UI ではぼけを弱めにし、読ませたい層だけを合焦させる",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "位置と色は時刻 t と比較の on だけで決まる式で書いてあるので、シーク・コマ送り・比較でも同じ姿になる。カメラの横揺れ ±0.35 が視差を足す。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "デモでは使っていないので、検証は最小の舞台(ハーネス: sphere radius=0.34 instances=7)で描き、uTime を進めると絵が変わることを確かめている。往復の位相 cyc を頂点から渡し、フラグメントで奥行きの割合 dt を求めて手がかりを付ける。",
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
