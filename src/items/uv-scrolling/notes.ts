/* UVスクロール — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/uv-scrolling.glsl|.hlsl・houdini/uv-scrolling/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "on では滝の面の模様が下へ流れ続け、地面の帯も同じ速さで進む。off では同じ模様が止まった布に見える。模様自体は単純でも、流れるだけで水やエネルギーの動きに読める。",
  caution: "模様の端がつながっていないと、流れるたびに継ぎ目が目立つ。繰り返し可能な模様にし、流速はループで整数タイル分にして頭と尻を合わせる。",
  tips: [
    "UV に時間×速度を足し、fract で繰り返す。これが全て",
    "2 層を違う速さで流すと、奥行きや渦の感じが出る",
    "流れ方向に模様を引き伸ばすと速度感が増す",
    "頂点は動かさないので、どんな形にも安く付けられる",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "滝の面と地面の帯に同じ ShaderMaterial を貼る。uOn=0 で流れを止める。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "デモが実際に使うソース。uv に時間を足して fract で繰り返し、山形と縞の模様を引く。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL 版と同じ計算を、定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Grid(XY 面・2 × 2・33 × 33)を置く(模様を貼る面)",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで time・amount・on を出す",
        "Cd が模様の色、f@value が流れの位相になる",
      ],
      notes: "グリッドの各点で流れた UV の模様値を計算し、Cd に模様の色、value に流れの位相を書く。on=0 で位相が止まる。",
      verified: true,
    },
  },
};
export default notes;
