/* 雪面・メタリック塗装の瞬き(微小面の閃き) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/discrete-glint-microfacets.glsl|.hlsl・houdini/discrete-glint-microfacets/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "手前の雪丘に寄った構図で、onでは小さく鋭い星型の閃光が現れては消え、カメラの揺れに合わせて光る点が入れ替わる。offでは丘の斜面が均一に明るいだけである。",
  caution: "点の密度と解像度の関係でエイリアシングが出やすい。統計的な規格化をしないと明るさが不安定になる。",
  tips: ["閃きは密度と鋭さのバランスで雪らしくなる", "視点を動かすと光る点が入れ替わる"],
  methods: {
    three: {
      lang: "ts",
      notes: "雪の丘の表面に1400点の閃きを置き、各点の明るさをハッシュと時間で鋭く切り替えて星型のスプライトで描く。静止画でも読めるよう点は実物より大きく描く近似。offでは閃きを消し、滑らかな艶だけを残す。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "セルごとに乱れた微小面法線とハーフベクトルの内積を高指数で締め、偶然そろった面だけが鋭く光る離散グリントの芯。uvを入力に芯の計算を行い、色と変位へ反映する。uOn=0が比較のoff。",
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
