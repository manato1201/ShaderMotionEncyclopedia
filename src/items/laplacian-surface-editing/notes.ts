/* ラプラシアン表面編集 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/laplacian-surface-editing.glsl|.hlsl・houdini/laplacian-surface-editing/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "まず「編集前の表面」の状態を確認し、次に「細部を保って曲がった表面」へ変わる境目を見る。取っ手を引くと、細部の凹凸を保ったまま全体が滑らかに追従する様子に注目すると、原理の働きが読み取れる。",
  caution: "大きく回転させると微分座標の向きが合わず形が崩れる。",
  tips: ["細部保存と大域的な移動を両立できる", "回転を考慮する拡張で崩れを抑えられる"],
  methods: {
    three: {
      lang: "ts",
      notes: "波打つ面を時間 t と比較の on だけで決める。位相は t / 4 の小数部で、係数は整数周期(3)なのでループの頭と尻が一致する。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "縞の計算を位相で進める。freq 13・cycles 3・amp 0.28 がデモとそろう。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL 版と同じ計算を、定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。dxc(Linux版 v1.10)でコンパイル確認済み。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置き、Orientation を XY Plane、Size を 8 × 4.5、Rows 45・Columns 80 にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "スペアパラメータ time・loop・on・freq・cycles・amp を出し、time にキーを打つ",
        "Cd と value が書かれるので、レンダーでは Cd を発光に回すと模様が光る",
      ],
      notes: "グリッドの各点に縞の値 value と色 Cd を書く。on を 0 にすると地の色だけになる。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
