/* 接続関係を辿る出現(つながりの順序) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/topological-connection-reveal.glsl|.hlsl・houdini/topological-connection-reveal/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "現れる順序が接続の枝分かれと一致するかを見る。代表コマは橋桁が中央へ向けて組み上がる途中。近くても未接続の部品が遅れる点も追う。",
  caution: "接続関係の定義が観る人の理解とずれると、順序が唐突に感じられる。循環のある接続では辿る起点の決め方が要る。",
  tips: ["起点は構造の根元に置く", "循環では訪問済みの扱いを決める"],
  methods: {
    three: {
      lang: "ts",
      notes: "依存順序のレベル(橋脚→主塔→ケーブル→橋桁→照明)で部品を順に現す最小再現。近似の明記: 接続グラフの走査そのものではなくレベル割り当て。offでは一斉に現れる。デモ本体は demo.ts 側。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "板のuvだけを使う最小再現で、接続関係の順序(支える部品から)で部品を現し、組み立ての理屈を見せる。on=1が「橋脚から主塔・ケーブル・橋桁・照明の順に組み上がる」、on=0が「全部が一斉にフェードインする」。デモの実景そのものではなく、技法の芯の計算だけを取り出した版。近似の明記: 接続グラフの走査そのものではなく、依存順序のレベル(0〜4)を部品に割り当てて順に現す最小形。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL版と同じ芯の計算(接続関係の順序(支える部品から)で部品を現し、組み立ての理屈を見せる)を、定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。板のuvの最小再現。近似の明記: 接続グラフの走査そのものではなく、依存順序のレベル(0〜4)を部品に割り当てて順に現す最小形。dxcでコンパイル確認済み。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置き、Orientation を XY Plane、Size を 8 × 4.5、Rows 45・Columns 80 にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで time・loop・on を出し、time にキーを打つ",
        "Cd がそのまま絵になる。レンダーでは発光(エミッション)に回すと板の絵として光る",
      ],
      notes: "グリッドの各点を板のuvとみなす最小再現で、接続関係の順序(支える部品から)で部品を現し、組み立ての理屈を見せる。Cdに絵の色、value/effectにon/offの色の差の大きさを書く。on=0では「全部が一斉にフェードインする」になる。近似の明記: 接続グラフの走査そのものではなく、依存順序のレベル(0〜4)を部品に割り当てて順に現す最小形。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
