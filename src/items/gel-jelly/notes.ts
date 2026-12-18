/* ジェル — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/gel-jelly.glsl|.hlsl・houdini/gel-jelly/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";
const notes: ItemNotes = {
  lookFor: "ジェルは上下に潰れるたび横に膨らみ、縁だけが明るく光って中が透ける。内部の泡と果物の粒が透けて見えるので、表面だけでなく中身のある柔らかさが伝わる。",
  caution: "不透明のまま揺らすだけではゴムの塊に見える。透け感(フレネルと不透明度)と、潰れたら膨らむ体積の釣り合いがジェルらしさの芯。揺れが速すぎると液体、遅すぎると硬く見える。",
  tips: [
    "縦の潰れと横の膨らみを逆位相にして体積を保つ",
    "縁のフレネルを明るく、中を薄くすると透け感が出る",
    "泡は uv のハッシュで散らし、表面より少し暗く置く",
  ],
  methods: {
    three: { lang: "ts", notes: "皿の上の球を潰してジェルにし、頂点シェーダーの揺れとフレネルで質感を作る。uOn で硬い塊とジェルを切り替える。", verified: true },
    glsl: { lang: "glsl", notes: "頂点で縦横逆位相の揺れを与え、フラグメントでフレネル・泡・鏡面反射を重ねる。off では不透明で揺れない。", verified: true },
    hlsl: { lang: "hlsl", notes: "GLSL 版と同じ計算を、定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。", verified: true },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置き、Orientation を XY Plane、Size を 4 × 2.25、Rows 45・Columns 80 にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで time・loop・amount・on を出し、time にキーを打つ",
        "Cd を色として表示し、value で効果の強さの分布を確かめる",
      ],
      notes: "グリッドの各点にジェルの色を Cd、明るさを value に書く。on を 0 にすると硬い塊の色になる。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
