/* 消失点へ集まる線で奥行きを引く — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/vanishing-point-guide.glsl|.hlsl・houdini/vanishing-point-guide/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "床の両縁と天井の高さから引いた 4 本の線が、奥の輪の中心へまっすぐ集まる。柱の列の間隔が奥ほど詰まることと重なって、空間の深さが測れる。",
  caution: "消失点はカメラの向きで決まる。カメラを振ると点も画面の中で動くので、ガイドは固定した絵の上ではなくカメラの向きから毎回引く。",
  tips: [
    "ガイドは床・天井・壁の縁など、実際に平行な辺に沿わせると嘘にならない",
    "消失点を主役の後ろに置くと、線の収束が視線を主役へ運ぶ",
    "二点透視では左右に点が分かれるので、建物の角ごとに線の束を分ける",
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
