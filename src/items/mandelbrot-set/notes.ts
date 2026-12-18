/* マンデルブロ集合 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/mandelbrot-set.glsl|.hlsl・houdini/mandelbrot-set/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor:
    "黒い本体の縁から色の帯が何重にも巻き、ズームしても新しい渦巻きと小さい本体が現れ続ける。色は発散の速さで決まるので、境界に近いほど帯が細かくなる。",
  caution:
    "反復回数が足りないと深いズームで色が潰れる。単精度浮動小数点では倍率 10⁴ 程度で座標が粗くなる。着色は回数の滑らか補正を入れないと帯の段差が目立つ。",
  tips: [
    "発散判定は |z|²>256 の大きな半径にすると滑らか着色が安定する",
    "ズームは指数関数で進めると一定の速さに見える",
    "中心は境界上の興味深い点(海馬の谷など)を選ぶ",
    "パレットは周期関数で回すと帯が虹色に循環する",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "GLSL タブのソースをそのまま ShaderMaterial に渡し、uTime・uOn(比較)・uAmount をデモから駆動する。光と霧の uniform は舞台と共有する。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "デモが実際に使うソース。`//== vertex ==` と `//== fragment ==` の見出しで 2 段に分けて渡す。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL 版と同じ計算を、定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置き、Orientation を XY Plane、Size を 8 × 4.5、Rows 45・Columns 80 にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで time・loop・amount・on を出し、time にキーを打つ",
        "Cd が色、effect が効果の強さ。on を 0 にすると比較の off の状態になる",
      ],
      notes: "グリッドの各点に Cd(色)と effect(効果の強さ)を書き、必要な項目では @P も動かす。時間の係数は整数周期なので loop 秒で頭と尻が一致する。",
      verified: true,
    },
  },
};
export default notes;
