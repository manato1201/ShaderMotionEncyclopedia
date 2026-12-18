/* 風の筋(障害物を避けて流れる) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/wind-streaks.glsl|.hlsl・houdini/wind-streaks/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "on では筋が気球の手前で上下左右へ分かれ、気球の脇を通って後ろで戻る。off では筋が気球を突き抜け、障害物がないのと同じ流れになる。押しのけられた筋ほど白く明るくなる点が、曲がりの強さの手がかりになる。",
  caution: "この押し出しは本物の流体計算ではなく、見た目の近似である。気球の後ろの渦や剥離は再現できないので、説明図では近似であることを添える。筋が気球にめり込む場合は押し出しの半径を気球より大きく取る。",
  tips: [
    "押し出しは x のガウス型で局所化すると、遠くでは元の流れに戻る",
    "筋の向きは押し出し量の微分から作ると、曲線に沿って傾く",
    "中心に近い筋ほど強く押し出すと、気球の表面で筋が詰まって速く見える",
    "色や明るさに曲がりの量を割り当てると、図解として読みやすくなる",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "細い箱を InstancedMesh で 500 本描く。押し出しと向きは頂点シェーダーの閉じた式。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "デモが実際に使っているソース。uOn = 0 で押し出しが 0 になる(比較の off)。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL と同じ位置の計算を定数バッファと頂点/ピクセルシェーダーで書いたもの(粒の形の描き方は最小形)。霧は除いている。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Grid(ZX 面・4 × 4・61 × 61)を置く",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで deflect・phase を出す(deflect 1)",
        "v@v が流れの向き、f@value が押し出し量になる",
      ],
      notes: "build.py はノードを組んで cook し、属性と値の範囲を assert で確かめる作りになっている。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
  },
};
export default notes;
