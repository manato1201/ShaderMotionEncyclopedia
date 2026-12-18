/* 周辺減光 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/vignette.glsl|.hlsl・houdini/vignette/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "中央の山と湖の明るさは変わらず、明るい空と花畑のある四隅だけが暗く沈む。強さはゆっくり呼吸するように変わるので、境界が固定された円でないことが分かる。",
  caution: "強くしすぎると四隅の情報が読めなくなる。文字や操作部品が縁にある画面では、半径を広げて影響を四隅だけに絞る。",
  tips: [
    "横方向を 1.25 倍に伸ばして距離を測ると、上下の縁より四隅で強く落ちる楕円形の減光になる",
    "smoothstep の幅を広く取ると、境界が見えない自然な落ち方になる",
    "色を掛けるだけなので、明るい場面でも暗い場面でも同じ強さで効く",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "明るい高原の風景を描画先へ描き、その絵に GLSL を掛けた板を置く。uPhase で強さをわずかに呼吸させる。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "デモが実際に使っているソース。中心からの距離の smoothstep で暗くする。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL 版と同じ距離と smoothstep。dxc(vs_6_0 / ps_6_0)でコンパイルを確認した(警告もエラー扱い)。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置き、Orientation を XY Plane、大きさを 1.0×1.0 にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "スペアパラメータ radius・strength を出す",
      ],
      notes: "格子の点の位置を画面座標とみなして減光を Cd に入れる。hython(Houdini 22.0)で組んで cook し、build.py の確認を通した。",
      verified: true,
    },
  },
};
export default notes;
