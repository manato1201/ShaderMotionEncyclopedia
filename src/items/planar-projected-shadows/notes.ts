/* 平面投影の影（影地図なしの鋭い影） — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/planar-projected-shadows.glsl|.hlsl・houdini/planar-projected-shadows/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "影の輪郭が人物の形そのままで、跳ぶにつれて伸びて薄くなるのを見る。影がないと足元が浮いて見える。",
  caution: "地面が平らでないと影が刺さったり浮いたりする。影を受ける面が一つに限られる。",
  tips: ["頂点を光の方向へ地面まで射影する", "高さで影の濃さを変えると跳躍が読める"],
  methods: {
    three: {
      lang: "ts",
      notes: "人物と同じ形の影メッシュを地面へ潰して光の方向へ倒し、高さで伸ばして薄くする近似。投影行列そのものは使わない。offは影なし。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "板のuvだけを使う最小再現で、平面への投影行列で影を直接描く: 光方向に沿って地面 y=0 まで伸ばした点が影になる。on=1が「影地図なしで輪郭の鋭い影が地面に落ちる」、on=0が「足元の丸いブロブ影だけになる」。デモの実景そのものではなく、技法の芯の計算だけを取り出した版。近似の明記: 3Dの投影行列ではなく、断面で影の投影点 = p - L×(p.y-地面)/L.y を計算する最小形。原理は平面投影と同じ。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL版と同じ芯の計算(平面への投影行列で影を直接描く: 光方向に沿って地面 y=0 まで伸ばした点が影になる)を、定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。板のuvの最小再現。近似の明記: 3Dの投影行列ではなく、断面で影の投影点 = p - L×(p.y-地面)/L.y を計算する最小形。原理は平面投影と同じ。dxcでコンパイル確認済み。",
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
      notes: "グリッドの各点を板のuvとみなす最小再現で、平面への投影行列で影を直接描く: 光方向に沿って地面 y=0 まで伸ばした点が影になる。Cdに絵の色、value/effectにon/offの色の差の大きさを書く。on=0では「足元の丸いブロブ影だけになる」になる。近似の明記: 3Dの投影行列ではなく、断面で影の投影点 = p - L×(p.y-地面)/L.y を計算する最小形。原理は平面投影と同じ。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
