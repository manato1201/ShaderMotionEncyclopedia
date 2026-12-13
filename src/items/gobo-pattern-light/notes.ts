/* ゴボの模様光(型板の影を回す) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/gobo-pattern-light.glsl|.hlsl・houdini/gobo-pattern-light/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "天井のスポットから落ちる光が、床の上で花びらのような模様になってゆっくり回る。中央の台座と球にも模様が乗り、影と光の斑が一緒に動く。off では型板が外れて、ただの丸い光の円になる。",
  caution: "型板が光源に近すぎると模様が大きくぼやけ、遠すぎると小さく硬くなる。穴の縁の影のぼけ具合はスポットの penumbra と影の解像度で決まる。回転が速いと模様が読めないので、ゆっくり回す。",
  tips: [
    "型板を実際に置いて影を落とすと、模様は影として自動で現れる",
    "スポークを 6 本の輪に並べると、回転が模様の動きとして読みやすい",
    "60° 回転で模様が元に戻る 6 回対称の並びにすると、180° 回すこのループでも継ぎ目が消える",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "型板は輪・中心円盤・6 本のスポークで組み、その隙間から光を通す板で、回転角は t だけの式。off は型板を光の外へ退避させる。模様はスポットの影として現れる。verify:render で描画・決定性・舞台裏の独立を確認した。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "極座標の花びら模様を明るさに使う例。デモでは使っていないので、検証は最小の舞台(箱の列)で描き、時間を進めると絵が変わることを確かめる予定。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL 版と同じ計算を定数バッファと入口 VSMain / PSMain で書いたもの。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Grid SOP で床を作る(Size 9×3、Rows 31・Columns 91)",
        "Attribute Wrangle(Run Over: Points)にこのコードを貼り、loop・ambient をスペアパラメータで出す",
        "再生すると Cd の模様が回る(f@light が明るさ)",
      ],
      notes: "床の点ごとに極座標の模様を計算する。VEX には smoothstep がないので smooth を使う。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
  },
};
export default notes;
