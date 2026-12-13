/* 円ワイプ(円が広がって入れ替わる) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/circle-wipe-transition.glsl|.hlsl・houdini/circle-wipe-transition/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "台座の部屋が画面中央の円の中から現れ、円が広がるにつれて柱の部屋が外側へ追いやられる。アイリスが閉じて開くのと違い、ここでは2場面が同時に見えていて境界が円の縁として動く。off では境界がなく一瞬で替わる。",
  caution: "円の半径は縦横比をそろえた距離で測らないと楕円になる。広がりきる半径は中心から最も遠い角まで必要で、足りないと角に前の場面が残る。中心を主役から外すと、主役が最後まで前の場面に取り残される。",
  tips: [
    "入ってくる場面の素材に画面座標のマスクを掛け、円の外を discard する",
    "縁に細い発光線を入れると、暗い場面同士でも境界の動きが読める",
    "中心は主役の画面上の位置に合わせると視線が運ばれる。ここでは固定中心で形を見せている",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "入ってくる場面の素材を複製し、onBeforeCompile で画面座標の円マスクを注入して外側を discard する。縁は拡散色を差し色に寄せて光らせる。off はマスクを切ってカット。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "ハーネスでは物の色を円の内外で切り替え、場面の色合いで表す最小の形。デモでは使っていない。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "本来の形のポスト処理。円の内側に次の場面、外側に前の場面を出す。verify:hlsl と verify:houdini で確認した。",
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
