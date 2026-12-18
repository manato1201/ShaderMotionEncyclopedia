/* 自己衝突回避(腕と体の押し合い) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/self-collision-avoidance.glsl|.hlsl・houdini/self-collision-avoidance/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "腕とお腹の接触面を見る。onではお腹の表面が腕の形に押し出され、腕は表面で止まる。offでは腕がお腹の中へ沈んでいく。",
  caution: "判定を細かくすると計算量が増える。押し戻しが強いと震動の原因になる。",
  tips: ["押し戻し量はめり込み深さに比例させる", "布や髪では自己衝突が特に目立つ"],
  methods: {
    three: {
      lang: "ts",
      notes: "人物の腕をお腹へ寄せ、onではお腹の球を腕の位置に合わせて押し出し、腕の角度も表面で止める。offではそのままめり込ませる。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "板のuvだけを使う最小再現で、表面同士のめり込み深さを求め、押し出しと停止で肉の厚みを保つ。on=1が「お腹が押し出されて腕が表面で止まる」、on=0が「腕が体にめり込む」。デモの実景そのものではなく、技法の芯の計算だけを取り出した版。近似の明記: メッシュ同士の衝突解法ではなく、めり込み深さ pen=max(0, r1+r2-d) を求めて表面を押し出す最小形。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL版と同じ芯の計算(表面同士のめり込み深さを求め、押し出しと停止で肉の厚みを保つ)を、定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。板のuvの最小再現。近似の明記: メッシュ同士の衝突解法ではなく、めり込み深さ pen=max(0, r1+r2-d) を求めて表面を押し出す最小形。dxcでコンパイル確認済み。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置き、Orientation を XY Plane、Size を 8 × 4.5、Rows 45・Columns 80 にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで time・loop・on を出し、time にキーを打つ",
        "Cd がそのまま絵になる。レンダーでは発光(エミッション)に回すと板の絵として光る",
      ],
      notes: "グリッドの各点を板のuvとみなす最小再現で、表面同士のめり込み深さを求め、押し出しと停止で肉の厚みを保つ。Cdに絵の色、value/effectにon/offの色の差の大きさを書く。on=0では「腕が体にめり込む」になる。近似の明記: メッシュ同士の衝突解法ではなく、めり込み深さ pen=max(0, r1+r2-d) を求めて表面を押し出す最小形。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
