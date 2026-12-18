/* スケルトンローディング — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/skeleton-loading.glsl|.hlsl・houdini/skeleton-loading/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor:
    "アバター・名前・写真・本文の形をした灰色のバーに、光の帯が繰り返し左から右へ流れる。読み込みが終わるとバーが消えて、同じ配置に本物の写真と文字が現れる。配置が先に見えているので、切り替わっても画面が跳ねない。",
  caution:
    "読み込みが一瞬で終わる場合は、スケルトンを出すとかえってちらつく。表示するなら最低表示時間を決めるか、遅いときだけ出す。バーの形が実際の内容と大きく違うと、切り替え時のずれが目立つ。",
  tips: [
    "バーの配置は実際の内容のレイアウトに合わせる。切り替えで画面が跳ねない",
    "光の帯(シマー)は 1 秒前後の周期で流すと、止まっていないことが伝わる",
    "回る輪だけの表示と違い、何がどこに来るかが先に分かるのが利点",
    "読み込みが速い場合は出さない・最低表示時間を設けるなど、ちらつき対策もセットで考える",
  ],
  methods: {
    three: {
      lang: "ts",
      notes:
        "skeletonState(t) が状態とシマーの位置を返し、デモはバーのシェーダーと内容の不透明度を切り替える。比較の off では回る輪だけを表示する。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes:
        "デモが実際に使うソース。バーの uv.x と帯の位置の距離で明るさを決める小さなシェーダー。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes:
        "GLSL 版と同じ計算を定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置き、Orientation を XY Plane、Size を 2.0 × 2.8、Rows 140・Columns 100 にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで time・loop・effect_on を出し、time にキーを打つ",
        "Cd を発光に回すと、カード上のスケルトンと光の帯が見える",
      ],
      notes:
        "グリッドをカードとみなし、バーの配置とシマーを手続き的に描く。effect_on を 0 にするとバーが消える。",
      verified: false,
    },
  },
};
export default notes;
