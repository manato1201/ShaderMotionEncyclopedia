/* 地平線は目の高さに置く — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/horizon-line-placement.glsl|.hlsl・houdini/horizon-line-placement/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "琥珀色の線が目の高さに合わせて上下し、柱を横切る位置が変わる。線より上に出た部分は目の高さより高い部分で、カメラが上がるほど線も柱の上へ登っていく。",
  caution: "線は画面の真ん中ではなく目の高さに置く。カメラを傾けると地平線は画面の中で上下するので、傾けた構図では線の位置も一緒にずらす必要がある。",
  tips: [
    "人物の目線の高さに線を合わせると、建物や柱の高さが人の背丈と比べられる",
    "線は奥の壁や遠景に置くと、前景の物を邪魔せずに基準になる",
    "カメラの高さを変える演出では、線の移動がそのまま高さの変化として読める",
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
      notes: "build.py は line → color → attribwrangle を組んで cook し、cue 属性の範囲と Cd の変化を確認する作り。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
  },
};
export default notes;
