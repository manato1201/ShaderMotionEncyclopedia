/* 並行編集で同時進行を示す — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/parallel-editing-crosscut.glsl|.hlsl・houdini/parallel-editing-crosscut/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "交互に提示される流れが同じ時間軸にあると読めるかを見る。切り替えが速くなるほど緊張が高まる点も確認する。",
  caution: "並行編集の全てが同時進行を表すわけではなく、主題の対比だけの場合もある。切り替えが多すぎると両方の流れが分からなくなる。",
  tips: ["合流点への期待を作る", "切り替え間隔で緊張を調整する"],
  methods: {
    three: {
      lang: "ts",
      notes: "棒の列を時間 t と比較の on だけで決める。位相は t / 10 の小数部で、係数は整数周期(3)なのでループの頭と尻が一致する。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "縞の計算を位相で進める。freq 5・cycles 3・amp 0.18 がデモとそろう。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL 版と同じ計算を、定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。dxc(Linux版 v1.10)でコンパイル確認済み。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置き、Orientation を XY Plane、Size を 8 × 4.5、Rows 45・Columns 80 にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "スペアパラメータ time・loop・on・freq・cycles・amp を出し、time にキーを打つ",
        "Cd と value が書かれるので、レンダーでは Cd を発光に回すと模様が光る",
      ],
      notes: "グリッドの各点に縞の値 value と色 Cd を書く。on を 0 にすると地の色だけになる。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
