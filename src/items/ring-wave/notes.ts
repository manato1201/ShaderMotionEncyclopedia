/* リングウェーブ — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/ring-wave.glsl|.hlsl・houdini/ring-wave/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";
const notes: ItemNotes = {
  lookFor: "中心の結晶が脈打つたびに新しい輪が生まれ、外へ広がりながら淡くなって消える。粒子も輪と一緒に外へ飛ぶので、衝撃が地面を伝わる感じが出る。off では輪が1つ止まっているだけ。",
  caution: "半径だけを大きくして濃さを保つと、巨大なドーナツが膨らむように見える。広がるほど薄く淡くすることと、輪の間隔をそろえることが波らしさの芯。",
  tips: [
    "半径は速く広がって徐々に遅くすると衝撃らしくなる",
    "濃さは半径とともに落とす(デモでは輪の太さ自体は拡縮で太くなる)",
    "粒子を同じ速さで外へ飛ばすと一体感が出る",
  ],
  methods: {
    three: { lang: "ts", notes: "輪ごとに位相をずらし、半径と不透明度を年齢から決める。粒子も同じ年齢で外へ飛ばす。", verified: true },
    glsl: { lang: "glsl", notes: "主役の箱を頂点シェーダーで同じ時間の式で動かす簡略版。デモ本体の人物や物の動きは TypeScript 側の同じ状態関数で決める。", verified: true },
    hlsl: { lang: "hlsl", notes: "GLSL 版と同じ計算を、定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。 dxc(Linux版 v1.10)でコンパイル確認済み。", verified: true },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置き、Orientation を XY Plane、Size を 4 × 2.25、Rows 45・Columns 80 にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで time・loop・amount・on を出し、time にキーを打つ",
        "Cd を色として表示し、value で効果の強さの分布を確かめる",
      ],
      notes: "グリッドの各点を同じ時間の式でずらし、状態の色を Cd、明るさを value に書く。on を 0 にすると比較の off の動きになる。",
      verified: true,
    },
  },
};
export default notes;
