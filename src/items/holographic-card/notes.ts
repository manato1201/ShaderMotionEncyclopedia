/* キラカード(ホログラム箔) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/holographic-card.glsl|.hlsl・houdini/holographic-card/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "カードを傾けると、絵と枠の上を虹色の帯が斜めに流れ、細かい粒が星のように瞬く。絵そのものは読めたままで、箔の光だけが角度で移る。",
  caution: "虹を強くしすぎると絵が読めなくなる。箔は絵の明るい所や枠で強く掛けると本物らしくなる(このデモは全面に下限 0.25 のマスクが掛かる)。粒のきらめきは画面の画素に張り付くとちらつくので、カードの uv で決める。",
  tips: [
    "色相は視線と法線の角度(N·V)と uv の斜め方向の和で回すと、傾けたときに帯が流れる",
    "きらめきは uv の細かいセルごとのハッシュで、角度が合ったセルだけ光らせる",
    "箔のマスクは絵の明るさや枠の位置で作る。全面に掛けると安っぽくなる",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "カードの絵は Canvas に描き(夕景・枠・星・文字の帯)、GLSL タブのシェーダーで箔を重ねる。カードは時刻で左右に傾く。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "デモが実際に使っているソース。N·V と uv から色相を回し、セルのハッシュできらめかせる。uOn = 0 でつや消し。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL と同じ計算を、位置・法線・uv を受ける形で書いた。絵のテクスチャは省略し、箔の色だけを返す。dxc(Linux 版)でコンパイルを確認した。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置く(Size 4 × 4・Rows 81・Columns 81)",
        "Attribute Wrangle(Points)を置き、このコードを貼る",
        "「スペアパラメータを作る」ボタンで amount・angle を出す",
        "Cd が箔の虹色、effect がきらめきの強さ",
      ],
      notes: "格子の点ごとに色相の回転と箔の色を Cd に、きらめきを effect に出す。hython 22.0.506 で build.py を実行して確認済み。",
      verified: true,
    },
  },
};
export default notes;
