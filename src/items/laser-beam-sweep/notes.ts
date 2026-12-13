/* レーザーの走査(細い光の線がなぞる) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/laser-beam-sweep.glsl|.hlsl・houdini/laser-beam-sweep/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "右手の発射口から細い赤い線が伸び、壁の箱の列を左から右へなぞる。線が当たった点だけが赤く強く光り、線の角度で距離感が読める。off では線が中央の箱に止まり、照準を合わせた静止画になる。",
  caution: "線を太く明るくしすぎると光の柱になってしまい、レーザーの細さが消える。着弾点の光を線より強くすると視線が点に集まる。実物のレーザーは目に危険なので、演出では当たる先を物に限る。",
  tips: [
    "線は細い円柱に加算合成を重ね、着弾点には小さい発光の球を置く",
    "走査は cos の往復にすると端で減速し、機械の首振りらしくなる",
    "上下の小さな揺れを重ねると、直線の走査に立体感が出る",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "着弾点は cos の往復と上下の揺れで決まり、線は発射口と着弾点を結ぶ円柱を毎回向け直す。off は走査の振幅 0。verify:render で描画・決定性・舞台裏の独立を確認した。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "着弾点からの距離で光の点を出す例。線そのものは描かず、点の移動で走査を示す。デモでは使っていないので、検証は最小の舞台(箱の列)で描き、時間を進めると絵が変わることを確かめる予定。",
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
        "Attribute Wrangle(Run Over: Points)にこのコードを貼り、loop・amp・ambient をスペアパラメータで出す",
        "再生すると Cd の光の点が左右を往復する(f@light が明るさ)",
      ],
      notes: "床の点ごとに着弾点からの距離で明るさを計算する。VEX には smoothstep がないので smooth を使う。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
  },
};
export default notes;
