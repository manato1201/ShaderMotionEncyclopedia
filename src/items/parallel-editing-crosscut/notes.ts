/* 並行編集で同時進行を示す — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/parallel-editing-crosscut.glsl|.hlsl・houdini/parallel-editing-crosscut/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "左の列車と右の走る人物が、明るい側が切り替わるたびにどちらも進んでいること。暗く落ちた側も止まらずに進むのが同時進行の読み。off では後半の場面が最初から始まる。",
  caution: "並行編集の全てが同時進行を表すわけではなく、主題の対比だけの場合もある。切り替えが多すぎると両方の流れが分からなくなる。",
  tips: ["合流点への期待を作る", "切り替え間隔で緊張を調整する"],
  methods: {
    three: {
      lang: "ts",
      notes: "列車の場面と走る人物の場面を左右に並べ、カット中の側だけ明るくして交互に切り替える。両場面とも進み続けるので同時進行が1枚でも読める。切り替え間隔は進むほど短くする。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "2つの出来事の物語時刻を同時に進め、切り替え間隔を短くしながら交互に見せる並行編集の芯。offは順番に見せる。uvを入力に芯の計算を行い、色と変位へ反映する。uOn=0が比較のoff。",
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
