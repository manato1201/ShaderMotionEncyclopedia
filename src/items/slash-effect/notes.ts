/* スラッシュエフェクト — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/slash-effect.glsl|.hlsl・houdini/slash-effect/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor:
    "剣を振り下ろすと青白い三日月の軌跡が残り、藁人形に当たった場所から火花が散る。軌跡はすぐに薄れて消える。",
  caution:
    "軌跡を長く残すと光の板に見える。デモでは振り始めから0.8秒で消える。剣の角度と軌跡の面を合わせる。",
  tips: [
    "軌跡の明るさは振りの速さに比例させる",
    "三日月の内側を薄くすると鋭く見える",
    "火花は当たった瞬間にだけ出す",
    "休止を入れて3秒ループにすると一撃の重みが出る",
  ],
  methods: {
    three: {
      lang: "ts",
      notes:
        "時刻 t から状態(位置・角度・速さ)を決める関数を置き、デモが人物や物の姿勢へ適用する。on/off で比較の動きを切り替える。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes:
        "同じ動きを頂点シェーダーで再現する版。uTime から状態を求めて頂点を動かし、uOn=0 が比較の off。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL 版と同じ計算を、定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。 dxc(Linux版 v1.10)でコンパイル確認済み。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置き、Orientation を XY Plane、Size を 8 × 4.5、Rows 90・Columns 160 にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで time・loop・on・intensity を出し、time にキーを打つ",
        "Cd と fx(効果の強さ)が書かれる。レンダーでは Cd を色・発光に回す",
      ],
      notes: "グリッドの各点に Cd(見た目の色)と fx(効果の強さ)を書く。on を 0 にすると比較の off の状態になる。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
