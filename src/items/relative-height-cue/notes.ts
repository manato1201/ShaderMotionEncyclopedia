/* 地面での高さ(遠い物ほど画面の上) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/relative-height-cue.glsl|.hlsl・houdini/relative-height-cue/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "奥の人物ほど足元の輪が画面の上へ上がり、地平線の線へ近づいていく。頭の高さではなく足元の位置を見るのが要点で、比較を切ると輪と線が消えて前後が曖昧になる。",
  caution: "地面が傾いていたり段差があると、足元の高さは距離ではなく地形を表してしまう。坂や階段では段ごとに地平線との関係を読み直す必要がある。",
  tips: [
    "足元から地平線までの画面上の距離は、距離に反比例して縮む",
    "同じ高さの物の頭は、目の高さの線を基準に上下へ分かれる",
    "浮いている物には使えないので、接地の影と組み合わせる",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "位置と色は時刻 t と比較の on だけで決まる式で書いてあるので、シーク・コマ送り・比較でも同じ姿になる。カメラの横揺れ ±0.35 が視差を足す。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "デモでは使っていないので、検証は最小の舞台(ハーネス: sphere radius=0.3 instances=6)で描き、uTime を進めると絵が変わることを確かめている。往復の位相 cyc を頂点から渡し、フラグメントで奥行きの割合 dt を求めて手がかりを付ける。",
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
