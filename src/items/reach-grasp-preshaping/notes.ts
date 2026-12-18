/* 掴む前に手の形が決まる — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/reach-grasp-preshaping.glsl|.hlsl・houdini/reach-grasp-preshaping/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "接触の前に指の開口がリンゴの直径を超え、触れた瞬間から閉じ始める点を見る。",
  caution: "物の形や向き、掴み方で開きの経過は変わる。視覚情報がないと調整は粗くなる。",
  tips: ["接触前に開口を最大にする", "物の大きさで開きを変える"],
  methods: {
    three: {
      lang: "ts",
      notes: "接近距離に応じて指の開きを先に用意する把持の事前形成を、2本の指とリンゴで示す最小実装。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "到達距離に応じて指の開きを先に用意する(最大開口は接触前、そこから対象寸法へ閉じる)把持の事前形成の芯。uvを入力に芯の計算を行い、色と変位へ反映する。uOn=0が比較のoff。",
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
