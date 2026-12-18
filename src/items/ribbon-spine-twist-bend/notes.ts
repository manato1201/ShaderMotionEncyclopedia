/* リボンスパイン（背骨のしなやかな曲げ） — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/ribbon-spine-twist-bend.glsl|.hlsl・houdini/ribbon-spine-twist-bend/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "腰から肩までの曲がりが、なだらかな弧になっているか一箇所で折れているかを見る。帯の縞の向きも少しずつ回る。",
  caution: "節が少なすぎると折れ目が残り、多すぎると制御が重くなる。帯のねじれ方向も揃える。",
  tips: ["帯の上の点で各節の位置と向きを決める", "曲げとひねりを分けて配分する"],
  methods: {
    three: {
      lang: "ts",
      notes: "腰から頭までの背骨の節と帯を、反り±52°・ひねり±38°で動かす。onでは中心線を弧にして節ごとに少しずつ曲げ、offでは腰の上の1点で折る。帯は背骨の中心線に沿わせて置く。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "板のuvだけを使う最小再現で、背骨の各節が少しずつ回る累積で、折れ目のないしなやかな曲げとひねりを作る。on=1が「各節が少しずつ回りしなやかに曲がる」、on=0が「1か所の蝶番で硬く折れる」。デモの実景そのものではなく、技法の芯の計算だけを取り出した版。近似の明記: リボンの面ではなく、背骨に沿った標本点の累積回転で帯の中心線と幅の変化(ひねり)を表す最小形。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL版と同じ芯の計算(背骨の各節が少しずつ回る累積で、折れ目のないしなやかな曲げとひねりを作る)を、定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。板のuvの最小再現。近似の明記: リボンの面ではなく、背骨に沿った標本点の累積回転で帯の中心線と幅の変化(ひねり)を表す最小形。dxcでコンパイル確認済み。",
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
      notes: "グリッドの各点を板のuvとみなす最小再現で、背骨の各節が少しずつ回る累積で、折れ目のないしなやかな曲げとひねりを作る。Cdに絵の色、value/effectにon/offの色の差の大きさを書く。on=0では「1か所の蝶番で硬く折れる」になる。近似の明記: リボンの面ではなく、背骨に沿った標本点の累積回転で帯の中心線と幅の変化(ひねり)を表す最小形。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
