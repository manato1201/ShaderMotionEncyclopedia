/* ブルーム(明るい所のにじみ) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/bloom-threshold.glsl|.hlsl・houdini/bloom-threshold/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "夜の街の窓・看板・街灯・月のまわりに光のにじみが広がり、暗い建物と川はそのまま残る。しきい値を超えた明るい部分だけがにじみの元になるので、暗い窓はにじまない。",
  caution: "しきい値が低すぎると画面全体が白く曇る。このデモは 8bit の描画先で明るさが 1 で頭打ちになるため、しきい値 0.60 は表示上の明るさに対する値。HDR の描画先では、明るい物を 1 より大きく作り、しきい値を置き直す。",
  tips: [
    "抜き出しは max(色 − しきい値, 0) の形にすると、境目が滑らかになる",
    "標本を半径の違う 2 つの輪(このデモは r と 2.2r)に置くと、芯の光と広い霧の両方を作れる",
    "足す強さは 1 前後から始め、にじみが形を壊さない範囲で上げる",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "夜の街の絵を描画先へ描き、その絵に GLSL を掛けた板を置く。窓や看板のような明るい所だけがにじむ。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "デモが実際に使っているソース。しきい値で抜き、8 方向×2 半径と中心の計 17 点の標本でぼかして足す。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL 版と同じ抜き出しとぼかし。dxc(vs_6_0 / ps_6_0)でコンパイルを確認した(警告もエラー扱い)。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置き、Orientation を XY Plane、大きさを 3.2×2.0 にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "スペアパラメータ threshold・strength を出す",
      ],
      notes: "格子の点の明るさがしきい値を超えた分を、その点の Cd に足す簡略版(ぼかしによる広がりは無い)。hython(Houdini 22.0)で組んで cook し、build.py の確認を通した。",
      verified: true,
    },
  },
};
export default notes;
