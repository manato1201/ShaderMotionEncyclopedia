/* 布シミュレーションの硬さ(伸びにくく曲がりやすい) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/xpbd-cloth-constraints.glsl|.hlsl・houdini/xpbd-cloth-constraints/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "布の長さと折り目を見る。onでは裾の位置がほぼ変わらず縦の折り目が波打ち、offでは布全体が伸びて裾が下がり、模様も縦に引き伸ばされる。",
  caution: "自己衝突の処理は別途必要で負荷が大きい。拘束の配分を誤ると布が紙やゴムに見える。",
  tips: ["伸縮・せん断・曲げで硬さを分けて設定する", "反復回数に依存しにくい解法だと調整が安定する"],
  methods: {
    three: {
      lang: "ts",
      notes: "旗の布を頂点ごとに変形し、onでは長さを保ちながら折り目の波を大きくし、offでは縦に伸ばして模様も引き伸ばす。風の強さは周期で変える。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "on では伸び約 2% に抑えて折り目 7 本を波打たせ、off では約 38% 伸びて模様も引き伸ばす旗の最小形。デモ側も拘束ソルバではなく頂点変形で見せる。 glslangValidator で頂点・フラグメント両段のコンパイルを確認した。",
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
      notes: "グリッドの各点に Cd(見た目の色)と value(効果の強さ)を書く。on を 0 にすると比較の off になり value は 0 になる。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
