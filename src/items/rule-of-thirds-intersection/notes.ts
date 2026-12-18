/* 三分割の交点に置く — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/rule-of-thirds-intersection.glsl|.hlsl・houdini/rule-of-thirds-intersection/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "格子の交点が主役を置く目安になる位置を見る。余白側に視線が流れる感覚も比べる。",
  caution: "三分割は絶対の法則ではなく、対称性が主題なら中央配置が強い。交点に機械的に合わせると不自然になる場合がある。",
  tips: ["交点を目安に微調整する", "余白側に意味を持たせる"],
  methods: {
    three: {
      lang: "ts",
      notes: "GLSLタブのソースをそのまま板に貼り、三分割の交点に灯台を置く構図と中央構図を比べる最小再現。デモ本体は demo.ts 側。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "板のuvだけを使う最小再現で、主役を三分割の交点に置き地平線を下1/3に合わせる構図。on=1が「灯台が左1/3の交点に立ち空と海が広がる」、on=0が「主役も地平線も中央で窮屈になる」。デモの実景そのものではなく、技法の芯の計算だけを取り出した版。近似の明記: 構図を示す模式図。交点と地平線の位置関係が芯。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL版と同じ芯の計算(主役を三分割の交点に置き地平線を下1/3に合わせる構図)を、定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。板のuvの最小再現。近似の明記: 構図を示す模式図。交点と地平線の位置関係が芯。dxcでコンパイル確認済み。",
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
      notes: "グリッドの各点を板のuvとみなす最小再現で、主役を三分割の交点に置き地平線を下1/3に合わせる構図。Cdに絵の色、value/effectにon/offの色の差の大きさを書く。on=0では「主役も地平線も中央で窮屈になる」になる。近似の明記: 構図を示す模式図。交点と地平線の位置関係が芯。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
