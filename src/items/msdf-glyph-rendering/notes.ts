/* MSDF文字(拡大しても角が鋭い) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/msdf-glyph-rendering.glsl|.hlsl・houdini/msdf-glyph-rendering/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "文字の角と払いの先を見る。onでは拡大しても稜が立ったまま太さも一定で、offでは角が丸くなって線が太って見える。",
  caution: "細い線や小さい文字では距離の解像度が足りず、線が消えることがある。生成時の距離範囲の設定が効く。このデモは3群の距離の最小値合成による近似で、実物のMSDFのmedian復元とは違う。",
  tips: ["チャンネル分割で稜の情報が残るのがMSDFの要点", "UIの文字や看板の拡大演出に向く"],
  methods: {
    three: {
      lang: "ts",
      notes: "「永」の字を3群の画に分け、各群の符号付き距離の最小値で合成する近似。実物のMSDFのmedian復元ではない。off は距離を膨らませてぼけ幅を広げ、角を丸める。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "板のuvだけを使う最小再現で、輪郭までの距離を3チャンネルに分け、中央値(median)で復元して角の鋭さを保つ。on=1が「拡大しても角と払いが鋭いままになる」、on=0が「通常の距離場では角が丸まり輪郭がぼける」。デモの実景そのものではなく、技法の芯の計算だけを取り出した版。近似の明記: 文字は線分の集まりで模式化し、3群の距離をRGBチャンネルに見立てる。復元の中央値式 max(min(r,g),min(max(r,g),b)) は実物と同じ。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL版と同じ芯の計算(輪郭までの距離を3チャンネルに分け、中央値(median)で復元して角の鋭さを保つ)を、定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。板のuvの最小再現。近似の明記: 文字は線分の集まりで模式化し、3群の距離をRGBチャンネルに見立てる。復元の中央値式 max(min(r,g),min(max(r,g),b)) は実物と同じ。dxcでコンパイル確認済み。",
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
      notes: "グリッドの各点を板のuvとみなす最小再現で、輪郭までの距離を3チャンネルに分け、中央値(median)で復元して角の鋭さを保つ。Cdに絵の色、value/effectにon/offの色の差の大きさを書く。on=0では「通常の距離場では角が丸まり輪郭がぼける」になる。近似の明記: 文字は線分の集まりで模式化し、3群の距離をRGBチャンネルに見立てる。復元の中央値式 max(min(r,g),min(max(r,g),b)) は実物と同じ。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
