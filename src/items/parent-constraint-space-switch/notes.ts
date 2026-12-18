/* 持ち物の追従先切替(手から机へ) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/parent-constraint-space-switch.glsl|.hlsl・houdini/parent-constraint-space-switch/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "掴む瞬間と置く瞬間のカップの位置と残像の軌跡を見る。onでは手に付いて運ばれ、置いた後は机に残って手だけが離れる。offでは切替のたびにカップが不自然な位置へ跳ぶ。",
  caution: "切替時の相対位置を記録し忘れると跳びが発生する。複数の追従先を混ぜると意図しない中間位置になる。",
  tips: ["切替フレームでワールド位置を記録してから親を替える", "重みを数フレームで移すとさらに滑らかになる"],
  methods: {
    three: {
      lang: "ts",
      notes: "人物の腕を2ボーンIKでマグカップの位置へ向け、カップは掴んでいる間だけ手に追従させる。offでは切替直後に追従先の原点へ跳ばせる。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "手と机の2つの親の間を4回切り替える。on は切替時のワールド位置を保つようオフセットを求め直し、off は固定オフセットで跳ぶ。残像で軌道の連続・不連続を比べる。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL版と同じ計算を定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。dxcでコンパイル確認済み。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置き、Orientation を XY Plane、Size を 8 × 4.5、Rows 45・Columns 80 にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "スペアパラメータ time・loop・on・switch_count を出し、time にキーを打つ (on は 1 が技法側、0 が比較側)",
        "@P が技法の位置へ移り Cd・value・pscale が書かれる。Copy to Points で球を置くと形が見える",
      ],
      notes: "グリッドの各点をGLSL版と同じ計算で技法の位置へ移し、Cd・value・pscale を書く。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
