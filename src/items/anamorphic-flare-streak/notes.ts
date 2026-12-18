/* アナモルフィックフレアの横筋 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/anamorphic-flare-streak.glsl|.hlsl・houdini/anamorphic-flare-streak/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "筋が水平方向にだけ伸び、縦には広がらないこと。車が画面中心に近いほどヘッドライトの筋が長くなる。",
  caution: "使いすぎると記号的で安っぽくなる。光源の遮蔽と連動させる必要がある。",
  tips: ["横一方向の核で伸ばす", "色味はレンズ次第"],
  methods: {
    three: {
      lang: "ts",
      notes: "夜の街の光源から横長のグラデーション板で筋を作る。光源が中心に近いほど長く伸ばす。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "板のuvだけを使う最小再現で、強い光点から水平方向へだけ長く伸びる筋を、横に緩く縦に鋭い指数減衰で作る。on=1が「街灯から青い横筋が画面を横切る」、on=0が「丸いグローだけになる」。デモの実景そのものではなく、技法の芯の計算だけを取り出した版。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL版と同じ芯の計算(強い光点から水平方向へだけ長く伸びる筋を、横に緩く縦に鋭い指数減衰で作る)を、定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。板のuvの最小再現。dxcでコンパイル確認済み。",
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
      notes: "グリッドの各点を板のuvとみなす最小再現で、強い光点から水平方向へだけ長く伸びる筋を、横に緩く縦に鋭い指数減衰で作る。Cdに絵の色、value/effectにon/offの色の差の大きさを書く。on=0では「丸いグローだけになる」になる。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
