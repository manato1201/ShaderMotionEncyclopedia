/* 色収差(画面端で色が離れる) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/lateral-chromatic-aberration.glsl|.hlsl・houdini/lateral-chromatic-aberration/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "画面の四隅の輪郭を見る。onでは建物や看板の縁に赤と青のずれが出て、中心に近いほどずれが消える。ずれの向きは中心から放射状である。",
  caution: "強くしすぎると安っぽい演出になる。実レンズでは補正済みのことが多い。",
  tips: ["ずれ量は中心からの距離の2乗に比例させると自然", "ゲームでは被弾や酔いの演出に短く使う"],
  methods: {
    three: {
      lang: "ts",
      notes: "風景写真の板をシェーダーで描き、RGB各チャンネルのサンプル位置を中心からの距離に応じて放射方向へずらす。onではずれ量が脈動し、offでは0にする。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "板のuvだけを使う最小再現で、倍率が波長で違うため、赤と青の像を中心から放射方向へずらして標本する。on=1が「四隅の輪郭に色の縁が出て中心はそのままになる」、on=0が「色が重なって白く見える」。デモの実景そのものではなく、技法の芯の計算だけを取り出した版。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL版と同じ芯の計算(倍率が波長で違うため、赤と青の像を中心から放射方向へずらして標本する)を、定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。板のuvの最小再現。dxcでコンパイル確認済み。",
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
      notes: "グリッドの各点を板のuvとみなす最小再現で、倍率が波長で違うため、赤と青の像を中心から放射方向へずらして標本する。Cdに絵の色、value/effectにon/offの色の差の大きさを書く。on=0では「色が重なって白く見える」になる。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
