/* 霞の層を重ねて奥行きを作る — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/atmospheric-haze-layers.glsl|.hlsl・houdini/atmospheric-haze-layers/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "淡い青紫の面が層ごとに重なり、奥の柱ほど色が霞へ溶けていく。層の境目が見えるので、霧の濃さではなく「何枚通ったか」で距離が段階として読める。",
  caution: "層の面が見えすぎるとガラス板のようになる。不透明度は 1 枚 0.1〜0.2 程度に抑え、枚数で稼ぐ方が自然になる。",
  tips: [
    "透過率は (1 − α) の枚数乗。α 0.16 を 5 枚で最奥は約 42% まで落ちる",
    "層の色を空の色に合わせると、遠景が背景へ溶ける",
    "2D の重ね絵では層ごとに色を寄せるだけでも同じ効果が出る",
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
