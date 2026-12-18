/* 全身IK(重心を保って手を伸ばす) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/full-body-ik-balance.glsl|.hlsl・houdini/full-body-ik-balance/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "腰が目標へ寄って沈み、反対の腕が開いて釣り合う所を見る。offでは体が固まったまま腕だけが伸び、玉に届かない。",
  caution: "拘束同士が競合すると解が不安定になる。優先度の設計が結果の自然さを左右する。",
  tips: ["拘束に優先度と重みを付ける", "重心の目標は支持範囲で管理する"],
  methods: {
    three: {
      lang: "ts",
      notes: "足を固定したまま腰・体幹・両腕・膝を連動させ、右手は2ボーンIKで棚の玉へ届かせる。手と玉の距離を実測表示する。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "板のuv上で棚の玉へ、腰の移動・体幹の傾き・反対の腕の釣り合いと2ボーンIKの肘位置で届かせる最小再現。uOn=0が比較のoffで、デモの場面そのものではない。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL版と同じ計算を、定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置き、Orientation を XY Plane、Size を 8 × 4.5、Rows 45・Columns 80 にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "スペアパラメータ time・loop・on を出し、time にキーを打つ",
        "Cd に色、value に効果の強さが書かれる",
      ],
      notes: "グリッドの各点で棚の玉へ、腰の移動・体幹の傾き・反対の腕の釣り合いと2ボーンIKの肘位置で届かせるCdとvalueに書く。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
