/* 軌跡のリボン(通った道を帯で残す) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/trail-ribbon.glsl|.hlsl・houdini/trail-ribbon/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "on では帯が曲がり方と速さを示し、先端が一番太く明るい。off では細い線だけになり、軌跡の量感が消える。帯が古いほど細く薄くなるため、進む向きも帯の形から読める。",
  caution: "帯の向きは接線と上方向の外積で決めるため、進路が真上を向くと帯がねじれて破綻する。急な上下動がある進路では、前の帯の向きを引き継ぐ平行移動フレームを使う。半透明の帯は描画順に注意する。",
  tips: [
    "u 方向を時間に割り当てると、過去の位置を式でさかのぼれる",
    "幅と透明度を古さで減らすと、進む向きが帯の形で読める",
    "接線は中心差分で取る。進路の式を変えても帯が追従する",
    "先端に光る球を置くと、帯の始点がはっきりする",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "220 × 1 分割の板を半透明・両面描画で置く。過去の位置は頂点シェーダーが進路の式からさかのぼる。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "デモが実際に使っているソース。uOn = 0 で帯の幅が 0.04 倍になる(比較の off)。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL と同じ計算を定数バッファと頂点/ピクセルシェーダーで書いたもの。霧は除いている。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Grid(ZX 面・4 × 4・61 × 61)を置く(点が帯の区間の種になる)",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで phase・span を出す(span 1.8)",
        "点が過去の進路の上に並び、f@value が古さになる",
      ],
      notes: "build.py はノードを組んで cook し、属性と値の範囲を assert で確かめる作りになっている。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
  },
};
export default notes;
