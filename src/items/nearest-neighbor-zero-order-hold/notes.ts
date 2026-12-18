/* ピクセル化（最近傍で拡大する） — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/nearest-neighbor-zero-order-hold.glsl|.hlsl・houdini/nearest-neighbor-zero-order-hold/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "拡大するほどブロックが大きくなるが、色が混ざらず輪郭が階段状に保たれるのを見る。",
  caution: "回転や斜めの拡大ではブロックの大きさが不揃いになる。整数倍の拡大が一番きれい。",
  tips: ["テクスチャのフィルタを Nearest にする", "整数倍スケールでブロックを揃える"],
  methods: {
    three: {
      lang: "ts",
      notes: "28×28のドット絵(ロケット)を拡大して描く。onではセル中心の値をそのまま保持する最近傍拡大でピクセルを四角く残し、offでは近傍を混ぜて輪郭をぼやけさせる。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "セル中心の値をそのまま保持する最近傍(零次ホールド)拡大の芯。混ぜないのでピクセルが四角く残る。offは近傍平均でぼやける。uvを入力に芯の計算を行い、色と変位へ反映する。uOn=0が比較のoff。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL版と同じ芯の計算を、定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。dxcでコンパイル確認済み。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置き、Orientation を XY Plane、Size を 4 × 2.25、Rows 45・Columns 80 にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "スペアパラメータ time・loop・on・amount を出し、time にキーを打つ",
        "Cd が色、value が芯の量になる。on を 0 にすると比較の off になる",
      ],
      notes: "グリッドの各点をuvとして同じ芯の計算を評価し、Cdに色、valueに芯の量、変位を点位置へ書く。on=0が比較のoff。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
