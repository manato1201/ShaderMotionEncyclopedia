/* 準結晶(切り取りと射影) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/quasicrystal-cut-and-project.glsl|.hlsl・houdini/quasicrystal-cut-and-project/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "10回対称の模様に繰り返しの周期がない様子を見る。off の格子タイルと比べると、同じ並びの繰り返しが見つからない。",
  caution: "このデモは波の重ね合わせによる近似で、切り取りと射影(cut-and-project)で点配置を作る本来の構成ではない。帯の分け方で模様の印象が大きく変わる。",
  tips: ["5方向の余弦波の和で10回対称の模様が作れる", "本来の準結晶は切り取りと射影で点配置を作る"],
  methods: {
    three: {
      lang: "ts",
      notes: "5方向の余弦波の重ね合わせで10回対称の準結晶模様を作る板シェーダーの最小再現。近似の明記: 高次元格子の切り取りと射影そのものではなく等価な波の重ね合わせ。offでは2方向の周期格子。デモ本体は demo.ts 側。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "板のuvだけを使う最小再現で、5方向の余弦波を重ねて10回対称で周期のない秩序ある模様を作る。on=1が「10回対称の準結晶らしい模様になる」、on=0が「2方向の周期格子になる」。デモの実景そのものではなく、技法の芯の計算だけを取り出した版。近似の明記: 高次元格子の切り取りと射影(cut-and-project)そのものではなく、その模様と等価な5方向余弦波の重ね合わせで表す最小形。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL版と同じ芯の計算(5方向の余弦波を重ねて10回対称で周期のない秩序ある模様を作る)を、定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。板のuvの最小再現。近似の明記: 高次元格子の切り取りと射影(cut-and-project)そのものではなく、その模様と等価な5方向余弦波の重ね合わせで表す最小形。dxcでコンパイル確認済み。",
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
      notes: "グリッドの各点を板のuvとみなす最小再現で、5方向の余弦波を重ねて10回対称で周期のない秩序ある模様を作る。Cdに絵の色、value/effectにon/offの色の差の大きさを書く。on=0では「2方向の周期格子になる」になる。近似の明記: 高次元格子の切り取りと射影(cut-and-project)そのものではなく、その模様と等価な5方向余弦波の重ね合わせで表す最小形。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
