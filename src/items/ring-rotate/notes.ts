/* 輪に並べて回す — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/ring-rotate.glsl|.hlsl・houdini/ring-rotate/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "琥珀色の先頭を目で追うと、板が手前から横、奥へと順に巡り、6 秒で元の場所に戻る。隣同士の角度はいつも 30° で、高さの段差が輪の上を回っていくので、並びの順序が途切れずに読める。一列に切り替えると、同じ回転でも各自がその場で回るだけで、順序は巡らない。",
  caution: "個数が増えると 1 個あたりの角度が狭くなり、半径を広げないと隣とぶつかる。弧の間隔は 2π × 半径 / 個数(ここでは約 1.05)で見積もる。回転が速すぎると順序が読めなくなるので、1 周の秒数は個数と相談して決める。向きを外向きにそろえるか、常に正面を向かせるかでも印象が変わる。",
  tips: [
    "角度は θi = i × 360° / 個数 + 360° × t / ループ秒数。全員に同じ回転を足すので、等間隔は自動で保たれる",
    "位置は (半径·sinθ, 0, 半径·cosθ)、向きのヨーも θ にすると外を向いてそろう",
    "高さや色に段差を付けると、回転の中でも順序と先頭が読める。目印は 1 個だけ強くする",
    "ループの終わりで角度がちょうど 360° 進むようにすると、継ぎ目なく繰り返せる",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "デモは applyRingRotate(panels, t, on)を呼んでいるだけ。on では輪の位置と外向きのヨー、off では一列の位置とその場回転のヨーを、同じ回転角から計算する。型検査と数式の確認に加え、verify:render でデモの描画も確認した。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "配置はシーン側で輪にしておき、頂点シェーダーが中心のまわりに回す例。全頂点に同じ回転を掛けるので角度の等間隔は保たれる。デモでは使っていないので、最小の舞台(箱の列)で描き、時間を進めると絵が変わり、6 秒で元に戻ることを確かめている(輪配置そのものは未描画)。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL 版と同じ計算を HLSL で書いたもの。行列は呼び出し側から渡す想定で、射影は D3D の深度 0..1 に合わせる。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Python SOP で 12 個の点を作る",
        "Attribute Wrangle(Run Over: Points)に snippet.vex を入れ、count 12・radius 2.0・loop 6 のスペアパラメータを出す",
        "各点の位置・向き(@N と @up)・高さ(height と @scale の y)・色(Cd)が決まるので、高さ 1・底が原点の板を Copy to Points で置く",
      ],
      notes: "角度は ptnum × 360° / count + 360° × Time / loop。位置は半径 2.0 の輪の上、@N は外向き、高さは 0.55 + 0.06 × ptnum で、先頭だけ琥珀色の Cd を付ける。",
      verified: true,
    },
  },
};
export default notes;
