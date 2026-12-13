/* 光の柱と塵(体積光の筋) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/volumetric-light-shaft.glsl|.hlsl・houdini/volumetric-light-shaft/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "高い窓口から斜めに光の柱が降り、床に光だまりを作る。柱の中では塵がゆっくり漂い、柱の傾きが変わるにつれて光だまりも滑る。off では柱と塵が消えて、床の光だまりだけが残る。",
  caution: "柱の不透明度を上げすぎると、物の輪郭が白く濁って奥行きが消える。加算合成で薄く重ね、縁はぼかす。塵は柱の中だけに置き、速く動かさないと空気の静けさが出る。",
  tips: [
    "柱は加算合成の円錐を薄くし、実際の明るさはスポットライトで作る",
    "塵は柱の軸の周りに固定シードで置き、t でゆっくり漂わせる",
    "柱の傾きを cos で振ると、光だまりの移動と合わせて時刻が伝わる",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "柱の傾きは cos の往復で決まり、円錐とスポットライトを同じ向きに回す。塵は固定シードの位置を t で漂わせる。off は柱と塵を隠す。verify:render で描画・決定性・舞台裏の独立を確認した。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "光の軸からの距離で柱の明るさを出す例（軸の起点は (-1.6, 4.2, -1.0) で、デモの (-2.9, 4.1, -0.9) とは違う）。デモでは使っていないので、検証は最小の舞台(箱の列)で描き、時間を進めると絵が変わることを確かめる予定。",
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
        "再生すると Cd の光だまりが柱の傾きに合わせて滑る(f@light が明るさ)",
      ],
      notes: "床の点ごとに光の軸からの距離を計算する。VEX には smoothstep がないので smooth を使う。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
  },
};
export default notes;
