/* カスケードシャドウ（近い影は細かく、遠い影は粗く） — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/cascaded-shadow-maps.glsl|.hlsl・houdini/cascaded-shadow-maps/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "手前の木の影の輪郭を見る。off では階段状に崩れ、on では滑らか。遠くの影はどちらも粗いが気にならない。",
  caution: "帯の境界で影の粗さが切り替わって見えることがある。境界を少し重ねて混ぜる。",
  tips: ["帯の分割は対数的に寄せる", "カメラが動くときは影地図の原点を texel に吸着させる"],
  methods: {
    three: {
      lang: "ts",
      notes: "並木道の地面テクスチャに影を描く近似。onは512²で描いて手前の影を描き直し、offは48²に描いて拡大する。本物の距離帯分割はGLSL版の量子化で示す。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "板のuv上で並木道の影の座標を距離帯(カスケード)ごとの解像度へ量子化し、手前だけ細かい影になる様子を比べる。デモ本体は512²描画と手前の描き直しによる近似最小再現。uOn=0が比較のoffで、デモの場面そのものではない。",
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
      notes: "グリッドの各点で並木道の影の座標を距離帯(カスケード)ごとの解像度へ量子化し、手前だけ細かい影になる様子を比べる。デモ本体は512²描画と手前の描き直しによる近似Cdとvalueに書く。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
