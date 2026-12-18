/* 視線の先と頭上に余白を残す — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/look-room-and-headroom.glsl|.hlsl・houdini/look-room-and-headroom/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "同じ人物・同じ部屋でも、配置だけで窮屈さが変わること。off では頭が画面上端に張り付く。",
  caution: "意図的に圧迫感を出す場合は逆の配置も有効である。余白の適正量は被写体の大きさで変わる。",
  tips: ["視線方向を先に決める", "頭上余白を切り詰めすぎない"],
  methods: {
    three: {
      lang: "ts",
      notes: "人物の横位置とカメラの高さだけを切り替えて、視線方向の余白と頭上余白を比べる。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "板のuvだけを使う最小再現で、視線の先に空間を残し頭上に余白を取る構図の置き方を示す。on=1が「向いた側に空間があり自然に見える」、on=0が「向いた側が壁に近く窮屈に見える」。デモの実景そのものではなく、技法の芯の計算だけを取り出した版。近似の明記: 構図の置き方を示す模式図で、余白の割合(視線側約62%・頭上約12%)は目安の配置として置く。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL版と同じ芯の計算(視線の先に空間を残し頭上に余白を取る構図の置き方を示す)を、定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。板のuvの最小再現。近似の明記: 構図の置き方を示す模式図で、余白の割合(視線側約62%・頭上約12%)は目安の配置として置く。dxcでコンパイル確認済み。",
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
      notes: "グリッドの各点を板のuvとみなす最小再現で、視線の先に空間を残し頭上に余白を取る構図の置き方を示す。Cdに絵の色、value/effectにon/offの色の差の大きさを書く。on=0では「向いた側が壁に近く窮屈に見える」になる。近似の明記: 構図の置き方を示す模式図で、余白の割合(視線側約62%・頭上約12%)は目安の配置として置く。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
