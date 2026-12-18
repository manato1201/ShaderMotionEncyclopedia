/* UIキラッと光る(シャインスイープ) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/ui-shiny-sweep.glsl|.hlsl・houdini/ui-shiny-sweep/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "報酬バナーの上を斜めの白い帯が左から右へ流れ、帯が通った所の宝石や星が一瞬強く光る。帯が過ぎると元の色に戻り、しばらく間を置いてまた流れる。",
  caution: "帯を常時流し続けるとうるさくなる。周期の半分以上は休ませ、注目させたいときだけ流す。このデモの帯は加算で足すので、白く飛ばないよう加算量を抑える。",
  tips: [
    "帯は斜め座標(u + v·傾き)と時刻の中心位置の差をガウスで落として作る",
    "星の瞬きは帯の中だけで強くすると、帯と一緒に光が移動して見える",
    "ボタンの形のマスク(SDF やアルファ)で帯を切り取ると、形の外へはみ出さない",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "バナーの絵は Canvas に描き(宝石・星・帯・ボタン)、GLSL タブのシェーダーが光の帯を重ねる。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "デモが実際に使っているソース。斜め座標のガウス帯と星の瞬き。uOn = 0 でつや消し。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL と同じ計算を全画面三角形で書いた。dxc(Linux 版)で vs_6_0 / ps_6_0 のコンパイルを確認した。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置く(Size 4 × 4・Rows 81・Columns 81)",
        "Attribute Wrangle(Points)を置き、このコードを貼る",
        "「スペアパラメータを作る」ボタンで amount・center を出す",
        "effect が帯の強さ、Cd が帯を重ねた色",
      ],
      notes: "格子の点ごとに光の帯の強さを effect に出す。hython 22.0.506 で build.py を実行して確認済み。",
      verified: true,
    },
  },
};
export default notes;
