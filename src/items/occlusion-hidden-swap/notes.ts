/* 遮蔽の裏で入れ替える出現 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/occlusion-hidden-swap.glsl|.hlsl・houdini/occlusion-hidden-swap/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "バスが中央で主役を完全に隠す瞬間を見る。画面左端に半透明の赤い車、右端に半透明の青いボートの残像が大きく出て、裏で入れ替わった前後が分かる。入れ替えがその瞬間の中に収まる点も追う。offでは残像は出ず、見えている場所で替わる。",
  caution: "遮蔽が不完全だと替わる瞬間が見えてしまう。半透明の遮蔽物では隠しきれない。",
  tips: ["完全遮蔽の時間を確保する", "通過速度にタイミングを合わせる"],
  methods: {
    three: {
      lang: "ts",
      notes: "バス幅3.2m・主役幅2.1mの重なりから遮蔽率を求める芯(swapState)。デモの車・ボート・バスと両端の残像はdemo.tsが組む。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "板のuv上でバスが主役を完全に隠す瞬間に車とボートを入れ替える。offは見えている場所で替わる最小再現。uOn=0が比較のoffで、デモの場面そのものではない(バス幅の数値はデモ側の3.2mとは別の最小形)。",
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
      notes: "グリッドの各点でバスが主役を完全に隠す瞬間に車とボートを入れ替える。offは見えている場所で替わる。Cdとvalueに書く。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
