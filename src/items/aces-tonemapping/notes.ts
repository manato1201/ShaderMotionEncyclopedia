/* ACESトーンマッピング(明部の白飛びを滑らかに) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/aces-tonemapping.glsl|.hlsl・houdini/aces-tonemapping/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "太陽の周りの空と発光球の色を見る。offでは平らな白に潰れ、onでは明部の中の階調と色の白への寄りが残る。露出が上がる場面ほど差が大きい。",
  caution: "近似式の実装が複数あり、正式なACESの色変換全体とは結果が一致しないことがある。",
  tips: ["近似式か正式変換かを区別する", "肌色と鮮やかな色の両方で確認する"],
  methods: {
    three: {
      lang: "ts",
      notes: "夕景の実景を描画先へ描き、画面いっぱいの板のシェーダーでクランプとACES近似曲線を切り替える。露出はループで1往復し、頭と尻で一致する。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "板のuvだけを使う最小再現で、HDR値に露出を掛け、ACES近似曲線 x(2.51x+0.03)/(x(2.43x+0.59)+0.14) で明部の肩を滑らかに白へ抜けさせる。on=1が「ACES近似曲線で明部の階調が残る」、on=0が「単純クランプで明部が平らな白に潰れる」。デモの実景そのものではなく、技法の芯の計算だけを取り出した版。近似の明記: 正式なACES色変換全体ではなく、広く使われる有理関数近似(Narkowicz近似)だけを使う。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL版と同じ芯の計算(HDR値に露出を掛け、ACES近似曲線 x(2.51x+0.03)/(x(2.43x+0.59)+0.14) で明部の肩を滑らかに白へ抜けさせる)を、定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。板のuvの最小再現。近似の明記: 正式なACES色変換全体ではなく、広く使われる有理関数近似(Narkowicz近似)だけを使う。dxcでコンパイル確認済み。",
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
      notes: "グリッドの各点を板のuvとみなす最小再現で、HDR値に露出を掛け、ACES近似曲線 x(2.51x+0.03)/(x(2.43x+0.59)+0.14) で明部の肩を滑らかに白へ抜けさせる。Cdに絵の色、value/effectにon/offの色の差の大きさを書く。on=0では「単純クランプで明部が平らな白に潰れる」になる。近似の明記: 正式なACES色変換全体ではなく、広く使われる有理関数近似(Narkowicz近似)だけを使う。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
