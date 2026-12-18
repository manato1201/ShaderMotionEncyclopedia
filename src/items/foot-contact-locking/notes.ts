/* 接地固定(フットロック) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/foot-contact-locking.glsl|.hlsl・houdini/foot-contact-locking/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "接地した珊瑚色の足と、ベルト上の青緑の発光バーが重なったまま一緒に後ろへ流れるかを見る。offではバーだけベルト速度で先へ行き、足が置いていかれて滑って見える。橙の輪は接地中の足の印。",
  caution: "固定が強すぎると膝の動きが不自然になる。接地判定の誤りは足の跳びとして目立つ。",
  tips: ["接地判定は高さと速度の両方で見る", "固定の強さは徐々に切り替える"],
  methods: {
    three: {
      lang: "ts",
      notes: "ベルト0.73m/s・歩幅0.85mで接地足を後退させる芯(footState)。デモの人物とトレッドミルはdemo.tsが組む。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "板のuv上で接地中の足をベルト速度0.73m/s・歩幅0.85mで後退させ、滑る場合と比べる最小再現。uOn=0が比較のoffで、デモの場面そのものではない。",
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
      notes: "グリッドの各点で接地中の足をベルト速度0.73m/s・歩幅0.85mで後退させ、滑る場合と比べるCdとvalueに書く。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
