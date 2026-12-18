/* 曲線を等速で進む（弧長パラメータ化） — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/arc-length-reparameterization.glsl|.hlsl・houdini/arc-length-reparameterization/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "0.5秒ごとの残像の間隔を見る。on ではどこでも等間隔、off ではカーブの内側で詰まり直線で開く。",
  caution: "弧長の表は曲線を変えるたび作り直す。等速にしても向きの変化は急なままなので、姿勢は別に滑らかにする。",
  tips: ["getPointAt のように弧長で引く", "速さを変えたい所だけ後からイージングを掛ける"],
  methods: {
    three: {
      lang: "ts",
      notes: "閉じた Catmull-Rom 曲線の線路をトロッコが回る。on は getPointAt（弧長）で等速、off は getPoint（媒介変数）で速度が波打つ。0.5 秒ごとの残像の間隔で比べる。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "曲線を64分割した累積弧長表を頂点シェーダーで作り、目標弧長から位置を逆引きしてマーカーを置く。off は媒介変数のままの位置で、間隔の詰まり・開きが速度の波打ちを示す。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL版と同じ計算を定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。dxcでコンパイル確認済み。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置き、Orientation を XY Plane、Size を 8 × 4.5、Rows 45・Columns 80 にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "スペアパラメータ time・loop・on・segments を出し、time にキーを打つ (on は 1 が技法側、0 が比較側)",
        "@P が技法の位置へ移り Cd・value・pscale が書かれる。Copy to Points で球を置くと形が見える",
      ],
      notes: "グリッドの各点をGLSL版と同じ計算で技法の位置へ移し、Cd・value・pscale を書く。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
