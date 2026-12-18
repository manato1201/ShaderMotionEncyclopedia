/* ホワイトウォーター潜在量による泡生成 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/whitewater-potential-foam-generation.glsl|.hlsl・houdini/whitewater-potential-foam-generation/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "泡が波頭の砕ける所に限られるかを見る。デモは波頭のクレスト量で水面の頂点色を白くし、飛沫スプライトを添える近似で、二次粒子の生成自体は行わない。",
  caution: "実制作では閾値と発生率の調整が難しく、出し過ぎると画面が白く埋まる。二次粒子は流体へ影響を返さない近似が普通である。",
  tips: ["発生条件を可視化して調整する", "寿命と減衰で量を制御する"],
  methods: {
    three: {
      lang: "ts",
      notes: "波面頂点を動かし、クレストの砕け具合が大きい場所へ泡の点を出す最小実装。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "波面の砕け具合(クレストの高さと急峻さ)から泡生成ポテンシャルを作り、流れで運ばれて残る泡にする芯。uvを入力に芯の計算を行い、色と変位へ反映する。uOn=0が比較のoff。",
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
