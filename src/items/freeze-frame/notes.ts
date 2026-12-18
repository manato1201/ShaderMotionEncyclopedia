/* フリーズフレーム — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/freeze-frame.glsl|.hlsl・houdini/freeze-frame/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "ハードルを跳び越える頂点で動きが止まり、全身が空中で静止したままカメラがゆっくり寄る。左下の半透明の残像は止まる前の上昇の軌跡。解除されると落下が再開して着地する。比較を切ると止まらずに跳び越え、頂点の姿勢は一瞬しか見えない。",
  caution: "長く止めすぎると映像が固まった事故に見える。止める理由(決定的瞬間・説明・強調)が伝わる長さにする。止めている間に音やカメラなど何かは動かすと意図が読める。",
  tips: [
    "止めるのは動作の頂点や衝突の瞬間など、意味のある姿勢",
    "凍結中にカメラを動かすと止め絵が立体的に見える",
    "解除の瞬間に少し速くすると、止めた分の勢いが戻る",
    "凍結中の姿勢自体にはモーションブラーを付けない。止まる前の軌跡だけを薄く残すと、止まったことが読みやすくなる",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "時刻 t だけの式で姿勢が決まるので、シーク・コマ送り・比較でも同じ姿になる。比較の off は効果なしの形に切り替える。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "主役の箱だけを頂点シェーダーで跳ばせる例。デモでは使っていないので、検証は最小の舞台(箱の列)で描く。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL 版と同じ計算を、定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。先頭の // @verify 行が入口とプロファイルを示す。 dxc(Linux版 v1.10)でコンパイル確認済み。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Line SOP で 2 点を作る(0 番が主役、1 番が目標や基準)",
        "Attribute Wrangle(Run Over: Points)にこのコードを貼り、loop をスペアパラメータで出す",
        "Sphere を Copy to Points の左、ラングルを右の入力につなぐ",
      ],
      notes: "build.py は 3 つの時刻で値が期待どおりかと、球が 2 個コピーされることを確かめる作りになっている。",
      verified: true,
    },
  },
};
export default notes;
