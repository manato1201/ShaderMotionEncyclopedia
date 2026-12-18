/* 割り込み可能で可逆な遷移(ドロワー) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/interruptible-reversible-transition.glsl|.hlsl・houdini/interruptible-reversible-transition/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "開く途中のタップでドロワーがその場から反転すること。off では開き切るまで次の操作が効かない。",
  caution: "確定処理を伴う遷移では、見た目だけ戻しても内部状態が戻らない場合がある。可逆にできない操作は事前に示す必要がある。",
  tips: ["遷移は現在値から再開できる形で持つ", "取り消せない操作は遷移と分けて示す"],
  methods: {
    three: {
      lang: "ts",
      notes: "進み具合を現在値として持ち、タップのたびに目標を切り替える。off では移動中のタップを捨てる。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "ドロワーの進み具合を現在値として持ち、on では途中で反転し、off では終わるまで受け付けない最小形。 glslangValidator で頂点・フラグメント両段のコンパイルを確認した。",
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
