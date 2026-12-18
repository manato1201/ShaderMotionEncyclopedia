/* 風の流れ（岩を回り込む風と草のなびき） — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/flow-field-lines.glsl|.hlsl・houdini/flow-field-lines/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "粒子の流れが岩の手前で分かれて回り込み、後ろで巻き込むのを見る。草のなびく向きも場所で変わる。",
  caution: "渦は風速と障害物の形で変わる。粒子が速すぎると流れの形が読めない。",
  tips: ["向きの場を先に作り、粒子と草で同じ場を共有する", "岩の後ろは速度を落として渦を足す"],
  methods: {
    three: {
      lang: "ts",
      notes: "岩を回り込む流れの場(向きと速さ、岩の後ろの渦)を定義し、風の筋240本を短い帯の連なりとして場に沿わせ、草のなびく向きも場所ごとに場から決める。offでは場を直進に切り替える。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "デモでは使っていない簡略版。格子状の短い線分を解析的な流れの向きへ向ける(y = y0 + bend sin(1.4x + 2y0))。岩を回り込む場や草はデモ側の実装。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL 版と同じ流れの線の計算を定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。dxc(Linux版 v1.10)でコンパイル確認済み。デモ実景そのものではない。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Grid(ZX 面・4 × 4・61 × 61)を置く",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで bend・phase を出す(bend 0.35)",
        "v@v が場の向き、f@value が傾き dy/dx、Cd が高さによる色になる",
      ],
      notes: "格子の点で流れの向き v@v と傾き value、色 Cd を求める簡略版。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
