/* 形を弧に沿って曲げる（ドメインベンド） — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/sdf-bend-domain.glsl|.hlsl・houdini/sdf-bend-domain/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "橋桁と欄干、街灯が一体で弧を描き、内側が潰れず断面が保たれているのを見る。",
  caution: "曲げが強いと内側が圧縮され、外側が引き伸ばされる。テクスチャの伸びに注意する。",
  tips: ["座標を曲げてから形を評価する", "曲げの中心と半径で制御する"],
  methods: {
    three: {
      lang: "ts",
      notes: "橋桁・路面・欄干など橋の部品の頂点を、まっすぐな状態から座標ごと弧に沿って曲げる(最大95°)。部品は長さ方向に60分割してあり、offでは曲げ量0でまっすぐな橋になる。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "板のuvだけを使う最小再現で、座標ごと弧に沿って回すドメインベンドで、断面を保ったまま形を曲げる。on=1が「橋が断面を保ったまま弧に沿ってしなる」、on=0が「まっすぐなままになる」。デモの実景そのものではなく、技法の芯の計算だけを取り出した版。近似の明記: ベンドは距離を歪めるため、距離場の値は近似になる(描画の輪郭として使う最小形)。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL版と同じ芯の計算(座標ごと弧に沿って回すドメインベンドで、断面を保ったまま形を曲げる)を、定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。板のuvの最小再現。近似の明記: ベンドは距離を歪めるため、距離場の値は近似になる(描画の輪郭として使う最小形)。dxcでコンパイル確認済み。",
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
      notes: "グリッドの各点を板のuvとみなす最小再現で、座標ごと弧に沿って回すドメインベンドで、断面を保ったまま形を曲げる。Cdに絵の色、value/effectにon/offの色の差の大きさを書く。on=0では「まっすぐなままになる」になる。近似の明記: ベンドは距離を歪めるため、距離場の値は近似になる(描画の輪郭として使う最小形)。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
