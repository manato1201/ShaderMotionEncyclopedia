/* ゴッドレイ(木漏れ日の光の筋) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/god-rays-occlusion-radial.glsl|.hlsl・houdini/god-rays-occlusion-radial/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "筋が太陽から地面の光だまりへ向かうことと、筋の中の塵。カメラが動くと筋の重なりが変わる。",
  caution: "デモは加算合成の板で筋を作るため、視点が大きく変わると板の薄さが見える。画面空間で遮蔽マスクを放射集積する方式では、光源が画面外へ出ると破綻し、標本が少ないと筋が段々になる。",
  tips: ["筋は太陽から光だまりへ向けて張る", "実制作では遮蔽マスクの放射集積方式もある"],
  methods: {
    three: {
      lang: "ts",
      notes: "太陽から地面の光だまりへ加算合成の板を張り、根元ほど明るくする。塵の粒子を筋の中に置く。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "板のuvだけを使う最小再現で、太陽方向へ画面空間で放射状に標本を集め、遮蔽物で途切れる光の筋を作る。on=1が「木々の隙間を通った光だけが筋になって届く」、on=0が「遮蔽なしの均一なグローになる」。デモの実景そのものではなく、技法の芯の計算だけを取り出した版。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL版と同じ芯の計算(太陽方向へ画面空間で放射状に標本を集め、遮蔽物で途切れる光の筋を作る)を、定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。板のuvの最小再現。dxcでコンパイル確認済み。",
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
      notes: "グリッドの各点を板のuvとみなす最小再現で、太陽方向へ画面空間で放射状に標本を集め、遮蔽物で途切れる光の筋を作る。Cdに絵の色、value/effectにon/offの色の差の大きさを書く。on=0では「遮蔽なしの均一なグローになる」になる。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
