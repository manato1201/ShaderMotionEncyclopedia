/* 細分割曲面(Catmull-Clark) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/catmull-clark-subdivision.glsl|.hlsl・houdini/catmull-clark-subdivision/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "段階が進むごとに角が丸まり、先細りの形が保たれたまま滑らかになる様子を見る。橙のケージとの差も確認する。",
  caution: "頂点の価数が4でない異常頂点の周りでは曲率の分布が乱れやすい。",
  tips: ["折り目を残したい辺にはクリース値を付ける", "極限位置を直接評価すると分割回数を増やさずに済む"],
  methods: {
    three: {
      lang: "ts",
      notes: "Catmull-Clark の規則そのままで四角形メッシュを細分割し、レベル 0〜3 のメッシュを 1 秒ごとに切り替える。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "立方体の面点・辺点・頂点更新をCatmull-Clark規則で計算し、ケージから細分割後の点へ補間する。off はケージのまま。",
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
        "スペアパラメータ time・loop・on・level を出し、time にキーを打つ (on は 1 が技法側、0 が比較側)",
        "@P が技法の位置へ移り Cd・value・pscale が書かれる。Copy to Points で球を置くと形が見える",
      ],
      notes: "グリッドの各点をGLSL版と同じ計算で技法の位置へ移し、Cd・value・pscale を書く。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
