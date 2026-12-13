/* 時計ワイプ(針のように掃く) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/clock-wipe-transition.glsl|.hlsl・houdini/clock-wipe-transition/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "真上の継ぎ目から時計回りに針の境界が回り、掃かれた右側から琥珀色の壁の台座の部屋が現れて、左側には青緑の壁と柱の部屋が残る。背景の壁も場面の一部なので、扇形の境界は画面全体で読める。一回りで入れ替えが終わるので、進み具合が角度としてそのまま読める。off では針がなく一瞬で替わる。",
  caution: "中心付近では境界の移動が遅く、端では速い。主役が中心にいると切り替わりの瞬間が曖昧になる。回転の向きを逆にすると時間の巻き戻しに見えるので、意味に合わせて選ぶ。",
  tips: [
    "角度は atan2(x, y) で上を 0 にすると、時計の針の読み方と一致する",
    "縦横比をそろえてから角度を測ると、境界は画面上の円ではなく楕円に沿って回る。画面上の角度で一定速度にしたいなら補正しない",
    "縁の発光線は針そのものとして読めるので、細く強く入れる",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "両場面の素材を複製し、onBeforeCompile で角度マスクを注入する。入ってくる場面は掃かれた扇形の中だけ、出ていく場面は扇形の外だけを残す。off はマスクを切ってカット。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "ハーネスでは物の色を角度のしきい値で切り替え、場面の色合いで表す最小の形。デモでは使っていない。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "本来の形のポスト処理。針の角度より手前に次の場面、奥に前の場面を出す。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Grid SOP(Points、XY、Size 1×1、Center 0.5,0.5)で画面の点の格子を置く",
        "Attribute Wrangle(Points)に貼り、loop と aspect をスペアパラメータで出す",
        "f@mask(1=次の場面)を Cd や合成のマスクに使う",
      ],
      notes: "build.py は t=0・2.5・5・9.5 を sample し、t=2.5 で amount が 0.5 を超え、t=5 で mask の平均がほぼ 1、t=9.5 で mask・amount がほぼ 0 になることを assert する想定。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
  },
};
export default notes;
