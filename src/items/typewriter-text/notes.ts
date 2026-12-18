/* タイプライター — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/typewriter-text.glsl|.hlsl・houdini/typewriter-text/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";
const notes: ItemNotes = {
  lookFor: "文字が左から1字ずつ現れ、カーソルの四角が打つ位置で点滅しながら進む。行が終わると次の行の頭へ移る。全文が出たあと巻き戻すように消えて、また打ち始める。",
  caution: "速すぎるとただの表示、遅すぎると読む側が待たされる。句読点のあとに少し間を置くと自然になる。プロポーショナルフォントではカーソル位置が計算しにくいので等幅が向く。",
  tips: [
    "文字数は時刻から決め、フレームレートに依存させない",
    "カーソルは打つ位置に置いて点滅させる",
    "句読点や改行のあとに小さな間を入れると読みやすい",
  ],
  methods: {
    three: { lang: "ts", notes: "時刻から打たれた文字数を決め、Canvas テクスチャに等幅フォントで描く。off では全文を一度に表示する。", verified: true },
    glsl: { lang: "glsl", notes: "セルの格子に対して、セルの番号が打たれた文字数以下なら文字の帯を表示する簡略版。デモ本体の文字は Canvas に描く。", verified: true },
    hlsl: { lang: "hlsl", notes: "GLSL 版と同じ計算を、定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。", verified: true },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置き、Orientation を XY Plane、Size を 4 × 2.25、Rows 45・Columns 80 にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで time・loop・amount・on を出し、time にキーを打つ",
        "Cd を色として表示し、value で効果の強さの分布を確かめる",
      ],
      notes: "グリッドの各点でセルの番号と打たれた文字数を比べ、紙と文字の色を Cd に書く。on を 0 にすると全文が表示される。",
      verified: true,
    },
  },
};
export default notes;
