/* 色温度で前後を分ける(暖色は手前) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/color-temperature-depth.glsl|.hlsl・houdini/color-temperature-depth/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "手前の球は琥珀色に暖かく、奥へ行くほど青く冷えていく。明るさはほぼそろえてあるので、色の温度だけが前後を分けている。比較を切ると列が平らに潰れて見える。",
  caution: "色温度の数値は見た目の目安で、物理的な黒体放射の色を再現しているわけではない。色覚の個人差もあるので、明度や大きさの手がかりを併用する。",
  tips: [
    "暖色と寒色の中間に無彩色を挟むと、段階が滑らかに読める",
    "明度をそろえると色温度だけの効果が確かめられる",
    "室内の暖かい光と窓の冷たい光のように、光源の色として置くと自然になる",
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
      notes: "build.py は line → color → attribwrangle を組んで cook し、cue 属性の範囲と並びを確認する作り。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
  },
};
export default notes;
