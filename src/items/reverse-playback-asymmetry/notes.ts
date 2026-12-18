/* 逆再生で滝が逆流する — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/reverse-playback-asymmetry.glsl|.hlsl・houdini/reverse-playback-asymmetry/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "水滴の軌跡が下へ伸びて(上昇の後ろ側)水しぶきが滝壺から集まり、水の筋が岩壁を登る所、泡が縮む所を見る。offは軌跡が上へ伸びる通常の落下と拡散。",
  caution: "摩擦や衝突のある動きは逆再生で不自然さが目立つ。音はそのままでは意味を失う。",
  tips: ["可逆に見える動きを選ぶ", "不可逆な現象の逆転を演出に使う"],
  methods: {
    three: {
      lang: "ts",
      notes: "滝の水の幕と水しぶきの粒、泡の流れ方向を時間の符号で反転させる。位相は整数周期でループが閉じる。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "板のuvだけを使う最小再現で、落下と拡散の時間の向きを反転し、上昇と収束に変える逆再生。on=1が「滝が逆流し水しぶきが収束する」、on=0が「通常再生で落下と拡散になる」。デモの実景そのものではなく、技法の芯の計算だけを取り出した版。近似の明記: 流体シミュレーションではなく、粒子の落下位相の符号反転で逆再生の非対称性を示す最小形。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL版と同じ芯の計算(落下と拡散の時間の向きを反転し、上昇と収束に変える逆再生)を、定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。板のuvの最小再現。近似の明記: 流体シミュレーションではなく、粒子の落下位相の符号反転で逆再生の非対称性を示す最小形。dxcでコンパイル確認済み。",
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
      notes: "グリッドの各点を板のuvとみなす最小再現で、落下と拡散の時間の向きを反転し、上昇と収束に変える逆再生。Cdに絵の色、value/effectにon/offの色の差の大きさを書く。on=0では「通常再生で落下と拡散になる」になる。近似の明記: 流体シミュレーションではなく、粒子の落下位相の符号反転で逆再生の非対称性を示す最小形。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
