/* まばたきと視線移動の協調 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/blink-saccade-coordination.glsl|.hlsl・houdini/blink-saccade-coordination/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "視線が一気に跳ぶ瞬間にまぶたが閉じる重なりを見る。注視している間はまばたきが抑えられる点も意識する。",
  caution: "同期は常に起きるわけではない。まばたきの頻度は課題や乾燥などで変わる。",
  tips: ["視線は跳躍として設計する", "跳躍にまばたきを重ねる"],
  methods: {
    three: {
      lang: "ts",
      notes: "眼球・虹彩・まぶたの最小構成で、注視対象4点への0.09秒の跳躍と、跳躍中心に重なるまばたきを同じ式で動かす。off は滑らかな追従とずれたまばたき。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "1秒ごとに注視対象が替わり、視線は0.09秒で跳躍し、まばたきの閉じ(ガウス型)が跳躍の中心に重なる。off は0.7秒かけた滑らかな追従で、まばたきは区間の真ん中にずれる。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL版と同じ計算を定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。dxcでコンパイル確認済み。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置き、Orientation を XY Plane、Size を 8 × 4.5、Rows 45・Columns 80 にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "スペアパラメータ time・loop・on・saccade を出し、time にキーを打つ (on は 1 が技法側、0 が比較側)",
        "Cd と value が書かれるので、レンダーでは Cd を発光に回すと結果が見える",
      ],
      notes: "グリッドの各点でGLSL版と同じ計算をし、value と Cd を書く。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
