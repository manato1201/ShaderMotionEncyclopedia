/* 布の伸び方向(縦糸・横糸・バイアス) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/anisotropic-cloth-warp-weft.glsl|.hlsl・houdini/anisotropic-cloth-warp-weft/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "重りが下がるにつれて布の格子模様を見る。onでは格子が斜めに剪断されて菱形になり、横幅が狭まる。offでは格子は長方形のまま縦に伸びるだけである。",
  caution: "方向を無視した等方モデルではドレープの落ち方や服の裾の形が変わる。織り方向はUV方向と対応させることが多い。",
  tips: ["バイアス方向の伸びが服の落ち感を決める", "格子模様の布で試すと剪断が目で追える"],
  methods: {
    three: {
      lang: "ts",
      notes: "格子模様の布を頂点ごとに変形する。onでは下ほど横へ剪断し横幅を狭めることで、斜め方向だけが伸びる布の歪みを表す。重りの位置は布の裾から求める。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "縦糸・横糸・バイアスでコンプライアンス(伸びやすさ)を変え、斜め荷重で剪断と横収縮が出る異方性変形の芯。uvを入力に芯の計算を行い、色と変位へ反映する。uOn=0が比較のoff。",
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
