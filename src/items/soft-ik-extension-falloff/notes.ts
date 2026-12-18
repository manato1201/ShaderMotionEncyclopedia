/* ソフトIK(伸び切り付近の緩和) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/soft-ik-extension-falloff.glsl|.hlsl・houdini/soft-ik-extension-falloff/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "リンゴへ伸ばす腕で、伸び切り付近でも肘の曲がりが残り、手の動きが急変しない所を見る。最大到達は腕の長さの 98%。",
  caution: "緩める範囲が広いと先端が目標に届かない印象になる。緩和の開始点は骨の長さに応じて調整が要る。",
  tips: ["緩和は伸び切りの直前から始める", "到達感とのバランスを取る"],
  methods: {
    three: {
      lang: "ts",
      notes: "2ボーンの腕と目標の最小構成。ソフトIKの距離圧縮を同じ式で解く。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "目標距離を伸び切り手前から滑らかに圧縮してから2ボーンIK(余弦定理)を解く。off は圧縮なしで肘が真っ直ぐになる。",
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
        "スペアパラメータ time・loop・on・softness を出し、time にキーを打つ (on は 1 が技法側、0 が比較側)",
        "@P が技法の位置へ移り Cd・value・pscale が書かれる。Copy to Points で球を置くと形が見える",
      ],
      notes: "グリッドの各点をGLSL版と同じ計算で技法の位置へ移し、Cd・value・pscale を書く。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
