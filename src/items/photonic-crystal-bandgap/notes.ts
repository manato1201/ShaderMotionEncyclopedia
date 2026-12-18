/* 構造色(角度で色が変わる蝶の羽) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/photonic-crystal-bandgap.glsl|.hlsl・houdini/photonic-crystal-bandgap/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "羽の色の移り変わりを見る。onでは羽が開く角度で青・紫・緑と色相が移動し、offでは羽ばたいても色が変わらない。",
  caution: "周期の乱れは色を鈍らせる。色素と違い退色しにくいのが構造色の利点である。",
  tips: ["薄膜干渉や回折格子も同じ仲間の構造色", "視点移動と組み合わせて初めて効果が出る"],
  methods: {
    three: {
      lang: "ts",
      notes: "蝶の羽にMeshPhysicalMaterialの虹色干渉(iridescence)をonで有効にし、羽ばたきで入射角を変えて色の移動を見せる。offでは干渉を切る。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "板のuv上で薄膜干渉の位相2nd·cosθ/λから色を作り、羽ばたきで入射角が変わると色相が移る。offは色素の一定色最小再現。uOn=0が比較のoffで、デモの場面そのものではない。",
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
      notes: "グリッドの各点で薄膜干渉の位相2nd·cosθ/λから色を作り、羽ばたきで入射角が変わると色相が移る。offは色素の一定色Cdとvalueに書く。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
