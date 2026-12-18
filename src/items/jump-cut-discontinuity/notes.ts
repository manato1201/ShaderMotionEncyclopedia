/* ジャンプカット（同じ構図で時間を跳ばす） — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/jump-cut-discontinuity.glsl|.hlsl・houdini/jump-cut-discontinuity/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "同じ椅子・同じ構図のまま、半透明の残像2体が前後のカットの姿勢で重なり、時計にも前後20分の針の残像が残る。onでは姿勢と針が跳び、offでは残像が消えて滑らかに移る。",
  caution: "跳びが小さすぎると単なるミスに見える。姿勢の差をはっきり付ける。",
  tips: ["構図を固定し、姿勢と小物だけを変える", "跳ぶ間隔を揃えるとリズムになる"],
  methods: {
    three: {
      lang: "ts",
      notes: "固定した部屋と椅子の構図の中で、人物の8つの姿勢(頭の向き・腕・体の傾き)を切り替える。onでは姿勢の間を補間せず跳ばせ、前後の姿勢と時計の針を残像で重ねて跳びを見せる。時計は1カット20分ずつ進む。offでは残像を消し、姿勢と時計を滑らかに移す。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "板のuvだけを使う最小再現で、同じ構図のまま姿勢の位相を離散ステップに量子化し、時間を跳ばす。on=1が「姿勢だけが跳んで時間の経過が伝わる」、on=0が「姿勢が連続に変わる通常の動きになる」。デモの実景そのものではなく、技法の芯の計算だけを取り出した版。近似の明記: 人物の造形ではなく、固定構図の中で姿勢位相だけを量子化する最小形。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL版と同じ芯の計算(同じ構図のまま姿勢の位相を離散ステップに量子化し、時間を跳ばす)を、定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。板のuvの最小再現。近似の明記: 人物の造形ではなく、固定構図の中で姿勢位相だけを量子化する最小形。dxcでコンパイル確認済み。",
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
      notes: "グリッドの各点を板のuvとみなす最小再現で、同じ構図のまま姿勢の位相を離散ステップに量子化し、時間を跳ばす。Cdに絵の色、value/effectにon/offの色の差の大きさを書く。on=0では「姿勢が連続に変わる通常の動きになる」になる。近似の明記: 人物の造形ではなく、固定構図の中で姿勢位相だけを量子化する最小形。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
