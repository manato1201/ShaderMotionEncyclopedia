/* ディスプレイスメントマッピング — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/displacement-mapping.glsl|.hlsl・houdini/displacement-mapping/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";
const notes: ItemNotes = {
  lookFor: "山の稜線が空に対して実際に凸凹し、斜面の影も高さに沿って落ちる。off では同じ色模様でも板は平らで、輪郭はまっすぐな直線になる。この輪郭の差がディスプレイスメントの本質。",
  caution: "分割が粗いと高さの細部が消え、頂点の間が直線で結ばれて角張る。法線を再計算しないと、形は変わっても陰影が平らなままになる。変位量を上げすぎると面が自己交差する。",
  tips: [
    "高さは稜線型(1−|noise|)にすると山らしくなる",
    "色は高さと傾斜で引く。高い所は雪、急な所は岩",
    "分割数は高さの細部に合わせる。遠景では少なくてよい",
  ],
  methods: {
    three: { lang: "ts", notes: "160×160 に分割した板の頂点を頂点シェーダーで押し出す。uOn で平らな板と地形を切り替える。", verified: true },
    glsl: { lang: "glsl", notes: "頂点で fbm の稜線型高さを法線方向へ加え、フラグメントで高さと傾斜から草・岩・雪の色を引く。off では変位量が0になる。", verified: true },
    hlsl: { lang: "hlsl", notes: "GLSL 版と同じ計算を、定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。 dxc(Linux版 v1.10)でコンパイル確認済み。", verified: true },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置き、Orientation を XY Plane、Size を 4 × 2.25、Rows 45・Columns 80 にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで time・loop・amount・on を出し、time にキーを打つ",
        "Cd を色として表示し、value で効果の強さの分布を確かめる",
      ],
      notes: "グリッドの各点を高さの分だけ持ち上げ、色を Cd、高さを value に書く。on を 0 にすると平らな板になる。hython では cook まで通るが、値の確認(build.py の検査)が通っていない。",
      verified: false,
    },
  },
};
export default notes;
