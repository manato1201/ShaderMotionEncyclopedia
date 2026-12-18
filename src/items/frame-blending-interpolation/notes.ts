/* フレームブレンド(コマ間の二重像) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/frame-blending-interpolation.glsl|.hlsl・houdini/frame-blending-interpolation/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "跳ねるボールの前後の位置が同時に薄く見えること。速い区間ほど二重像の間隔が開く。",
  caution: "輪郭の二重化が避けられない。明るさの変化がある素材ではちらつきが出る。",
  tips: ["動きの小さい素材に限る", "二重像を残像として意図的に使う"],
  methods: {
    three: {
      lang: "ts",
      notes: "8fpsのコマ境界で前後の位置に半透明の像を置き、主像をその間で補間する。速い区間ほど二重像の間隔が開く。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "板のuvだけを使う最小再現で、前後コマを半透明で重ね、主像を補間位置に置いて時間の段差を和らげる。on=1が「前後のコマが二重像として残り動きが滑らかに見える」、on=0が「低フレームレートのまま段差が見える」。デモの実景そのものではなく、技法の芯の計算だけを取り出した版。近似の明記: 実映像のコマ合成ではなく、移動する円で前後コマの重ねと主像の補間位置を示す最小形。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL版と同じ芯の計算(前後コマを半透明で重ね、主像を補間位置に置いて時間の段差を和らげる)を、定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。板のuvの最小再現。近似の明記: 実映像のコマ合成ではなく、移動する円で前後コマの重ねと主像の補間位置を示す最小形。dxcでコンパイル確認済み。",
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
      notes: "グリッドの各点を板のuvとみなす最小再現で、前後コマを半透明で重ね、主像を補間位置に置いて時間の段差を和らげる。Cdに絵の色、value/effectにon/offの色の差の大きさを書く。on=0では「低フレームレートのまま段差が見える」になる。近似の明記: 実映像のコマ合成ではなく、移動する円で前後コマの重ねと主像の補間位置を示す最小形。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
