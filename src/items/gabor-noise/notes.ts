/* ガボールノイズの質感（向きのある縞の塊） — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/gabor-noise.glsl|.hlsl・houdini/gabor-noise/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "細かい縞が場所ごとに少しずつ向きを変えながら横へ流れているのを見る。光の角度で陰影が変わる。",
  caution: "核が多すぎると白く潰れ、少なすぎると斑点になる。向きの分布で素材の性格が決まる。",
  tips: ["縞の波長と核の大きさの比を保つ", "向きを流れに沿わせると木目らしくなる"],
  methods: {
    three: {
      lang: "ts",
      notes: "canvasに縞の核900個を向きをそろえて描いたテクスチャを曲面パネルと箱に貼る。offは向きのない濃淡のテクスチャに切り替える。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "板のuvだけを使う最小再現で、向きを持つ正弦波にガウス包絡を掛けたガボール核を、格子の近傍セルから集めて質感を作る。on=1が「向きのそろった縞の塊で方向性のある質感になる」、on=0が「向きのない濃淡ノイズになる」。デモの実景そのものではなく、技法の芯の計算だけを取り出した版。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL版と同じ芯の計算(向きを持つ正弦波にガウス包絡を掛けたガボール核を、格子の近傍セルから集めて質感を作る)を、定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。板のuvの最小再現。dxcでコンパイル確認済み。",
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
      notes: "グリッドの各点を板のuvとみなす最小再現で、向きを持つ正弦波にガウス包絡を掛けたガボール核を、格子の近傍セルから集めて質感を作る。Cdに絵の色、value/effectにon/offの色の差の大きさを書く。on=0では「向きのない濃淡ノイズになる」になる。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
