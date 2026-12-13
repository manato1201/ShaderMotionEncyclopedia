/* 白へのディップ(白転) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/dip-to-white.glsl|.hlsl・houdini/dip-to-white/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "柱の部屋が白く飛んでいき、白の頂点で場面が替わって台座の部屋が現れる。黒へのフェードと式は同じでも、白い側へ抜ける分だけ軽く、夢や回想の入口のように見える。off では白の山がなく直接替わる。",
  caution: "白は画面の明るさの上限なので、長く保持すると目が疲れる。ここでは白さを最大でも 0.92 に抑え、頂点は一瞬だけにしている。暗い場面同士で使うと、まぶしさだけが残って場面のつながりが読めない。",
  tips: [
    "白さの上限を 1 未満にすると、頂点でも場面の輪郭がわずかに残って目に優しい",
    "閃光らしくしたいときは白へ落とす側を速く、戻す側をゆっくりにする",
    "黒転と使い分けると、区切りの重さと跳躍の軽さを場面ごとに選べる",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "画面全体の板を最後に描き、白の不透明度を 0.92×sin(πp) で動かす。撮影カメラのときだけ描く。off は板を出さず同じ時刻に場面だけ替える。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "ハーネスでは物の色を白へ混ぜ、場面の入れ替えは色合いで表す最小の形。デモでは使っていない。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "本来の形のポスト処理。2つの場面の絵のうち今の場面を出し、白へ混ぜる。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Grid SOP(Points、XY、Size 1×1、Center 0.5,0.5)で画面の点の格子を置く",
        "Attribute Wrangle(Points)に貼り、loop と aspect をスペアパラメータで出す",
        "f@amount(山の割合。使う側で 0.92 を掛ける)と f@mask(1=場面B)を Cd や合成に使う",
      ],
      notes: "画面の点の格子で、t=0 は amount 0、t=2.5 で amount が山に近づき、t=5 で mask 1・amount 0 になることを確かめる想定の build.py。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
  },
};
export default notes;
