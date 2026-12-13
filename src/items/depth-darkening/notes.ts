/* 遠いほど暗く落とす(明度で奥行き) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/depth-darkening.glsl|.hlsl・houdini/depth-darkening/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "手前の球は珊瑚色に明るく、奥へ行くほど同じ色のまま暗く沈んでいく。大きさの遠近と明度の階段が重なるので、並びの順序が一目で追える。比較を切ると奥の球が急に手前へ寄って見える。",
  caution: "背景が明るい場面では逆に遠い物を明るくする方が自然で、暗く落とすと影に入ったように読める。落としすぎると奥の物が床と同化して消えるので、最遠でも明度 0.25 程度は残す。",
  tips: [
    "明度は距離そのものではなく並びの順序(i/6)に比例させると、間隔が不均等でも階段が均等に読める",
    "色相は変えず明度だけを落とすと、同じ素材の列として読める",
    "最遠の明度を床より少し明るく残すと、輪郭が消えずに済む",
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
