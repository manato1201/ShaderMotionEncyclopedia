/* ジェスチャ速度の受け渡し — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/gesture-velocity-handoff.glsl|.hlsl・houdini/gesture-velocity-handoff/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "指を離した直後、指先の軌跡と広がる輪が離した位置に残る一方でカード列だけが滑り続ける様子を見る。カードの残像2層と下側の色の帯は実速度に比例して伸び、off では短い。onでは弾いた勢いのまま滑って減速し、offでは離した瞬間に遅い速度へ落ちる。",
  caution: "速度をそのまま渡すと、わずかな指の震えが大きな移動になることがある。上限と下限で整える必要がある。",
  tips: ["初速には上限と下限を設ける", "位置の連続に加えて速度も引き継ぐ"],
  methods: {
    three: {
      lang: "ts",
      notes: "初速3.4/sを引き継ぎ摩擦0.85で指数減衰させる芯(scrollState)。デモのカード列はdemo.tsが組む。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "板のuv上で離した瞬間の速度3.4/sを初速に、摩擦0.85の指数減衰でカード列を滑らせる。offは固定の遅い速度へ落ちる最小再現。uOn=0が比較のoffで、デモの場面そのものではない。",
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
      notes: "グリッドの各点で離した瞬間の速度3.4/sを初速に、摩擦0.85の指数減衰でカード列を滑らせる。offは固定の遅い速度へ落ちるCdとvalueに書く。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
