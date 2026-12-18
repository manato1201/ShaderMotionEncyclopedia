/* 正面から現れるディゾルブ(面の向き) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/facing-ratio-reveal.glsl|.hlsl・houdini/facing-ratio-reveal/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "左の胸像は実体として現れ、中央は正面が残って側面と輪郭が溶け、右は顔と胸の正面だけが残る。3体は同じ像の出現段階で、境目を発光の縁が囲む。首を振っても出現の順序は視点側に残る点も確かめる。",
  caution: "法線が滑らかでない面では順序が斑になり、意図した広がりにならないことがある。",
  tips: ["順序の向きで読み始めを決める", "法線の品質を先に整える"],
  methods: {
    three: {
      lang: "ts",
      notes: "胸像3体のシェーダーで|dot(N,V)|をしきい値と比較し、正対面から順に現す。3体は出現の位相を0.13ずつずらした同じ像。境目には発光の縁を走らせる。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "板のuvだけを使う最小再現で、法線と視線の内積(facing ratio)が閾値を超えた面から先に現れる出現。on=1が「正面を向いた面から先に現れ輪郭が後から付く」、on=0が「向きによらず一様にフェードする」。デモの実景そのものではなく、技法の芯の計算だけを取り出した版。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL版と同じ芯の計算(法線と視線の内積(facing ratio)が閾値を超えた面から先に現れる出現)を、定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。板のuvの最小再現。dxcでコンパイル確認済み。",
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
      notes: "グリッドの各点を板のuvとみなす最小再現で、法線と視線の内積(facing ratio)が閾値を超えた面から先に現れる出現。Cdに絵の色、value/effectにon/offの色の差の大きさを書く。on=0では「向きによらず一様にフェードする」になる。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
