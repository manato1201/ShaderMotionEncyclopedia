/* 万華鏡 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/kaleidoscope-mirror.glsl|.hlsl・houdini/kaleidoscope-mirror/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "夕景の色が 12 枚のくさびに折り返され、隣り合うくさびが鏡像になっている。ゆっくり回ると太陽や雲の色が模様の中を移動し、模様は 12 秒で一巡する。",
  caution: "くさびの数を増やすと模様は細かくなるが、元の絵の色の塊が小さくなって単調になる。折り返しの境目では絵が反転するので、文字のある絵には向かない。",
  tips: [
    "角度をくさびの幅で割り、余りを三角波に折り返すと鏡像になる。半径はそのまま使う",
    "サンプル位置は元の絵の狭い範囲に寄せると、色の変化が模様に出やすい",
    "回転は角度に時刻を足すだけ。中心を少し動かすと模様の組み替えが速くなる",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "夕景の絵を丸い板に映し、GLSL タブのシェーダーで座標を折り返す。筒と宝石のような飾りは舞台の小道具。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "デモが実際に使っているソース。角度の三角波折り返しで鏡像を作る。uOn = 0 で元の絵の円形切り抜き。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL と同じ計算を全画面三角形で書いた。dxc(Linux 版)で vs_6_0 / ps_6_0 のコンパイルを確認した。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置く(Size 4 × 4・Rows 81・Columns 81)",
        "Attribute Wrangle(Points)を置き、このコードを貼る",
        "「スペアパラメータを作る」ボタンで amount・segments を出す",
        "Cd の赤緑が折り返し後の座標、effect が中心からの距離",
      ],
      notes: "格子の点ごとに折り返した座標を Cd の赤緑に、中心からの距離を effect に出す。hython 22.0.506 で build.py を実行して確認済み。",
      verified: true,
    },
  },
};
export default notes;
