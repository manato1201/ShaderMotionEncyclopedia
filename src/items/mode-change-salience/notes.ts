/* モード変化の明示 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/mode-change-salience.glsl|.hlsl・houdini/mode-change-salience/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "編集モードへ入るとツールバー・選択枠・スライダーが現れて画面全体が変わる点を見る。off では小さな点の色だけが変わり、気づきにくい。",
  caution: "切替の演出だけでは、時間が経つと現在のモードを忘れる。常時の表示と組み合わせる必要がある。",
  tips: ["常時のモード表示を併用する", "モードごとに操作結果の違いを予告する"],
  methods: {
    three: {
      lang: "ts",
      notes: "ShaderMaterial に GLSL タブのソースをそのまま渡し、uTime と uOn(比較の on/off)を切り替える。デモ本体とは別の最小形で、描画確認は未実施。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "編集モードでツールバー・選択枠・スライダーが現れ、off では小さな点だけが変わる最小形。切替は約 0.8 秒。 glslangValidator で頂点・フラグメント両段のコンパイルを確認した。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL 版と同じ計算を、定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。dxc(Linux版 v1.10、警告もエラー扱い)で VSMain/PSMain のコンパイルを確認した。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置き、Orientation を XY Plane、Size を 8 × 4.5、Rows 45・Columns 80 にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで time・loop・on を出し、time にキーを打つ",
        "Cd と value(効果の強さ)が書かれる。レンダーでは Cd を色・発光に回す",
      ],
      notes: "グリッドの各点に Cd(見た目の色)と value(効果の強さ)を書く。on を 0 にすると比較の off になり value は 0 になる。hython では cook まで通るが、値の確認(build.py の検査)が通っていない。",
      verified: false,
    },
  },
};
export default notes;
