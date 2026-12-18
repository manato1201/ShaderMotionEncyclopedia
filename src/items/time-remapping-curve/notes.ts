/* タイムリマップ(スローと早送り) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/time-remapping-curve.glsl|.hlsl・houdini/time-remapping-curve/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "残像は再生時刻の等間隔で並ぶので、スロー区間では密に固まり、早送り区間では疎に伸びる。平らな区間でほぼ止まり、急な区間で速く進む対応を見る。",
  caution: "傾きが急すぎると中間の動きが飛んで見える。写像の編集点が多いと意図が読みにくくなる。",
  tips: ["傾きで速さを読む", "平らな区間で静止を作る"],
  methods: {
    three: {
      lang: "ts",
      notes: "再生時刻から素材時刻への区分線形の写像でボールの位置を決める。傾きがそのまま再生速度になる。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "再生時刻を素材時刻へ写す曲線でスロー・早送り・巻き戻しを表すタイムリマップの芯。写像の微分が再生速度になる。uvを入力に芯の計算を行い、色と変位へ反映する。uOn=0が比較のoff。",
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
