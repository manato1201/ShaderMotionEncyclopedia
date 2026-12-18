/* フィルム調トーンマッピング（Hable） — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/hable-tonemapping.glsl|.hlsl・houdini/hable-tonemapping/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "モニタの左半分では太陽が白く潰れて岩影も黒く沈むのに対し、右半分では太陽の周りの空の階調と岩影の形が残る点を見る。露出が変わっても右は潰れにくい。off では画面全体が左と同じ切り取りになる。",
  caution: "曲線の係数を強くしすぎると全体が眠くなる。露出とセットで調整する。",
  tips: ["明部の肩と暗部のつま先を別々に寄せられる", "白点を決めてから露出を合わせる"],
  methods: {
    three: {
      lang: "ts",
      notes: "実物の場面を組み、絵は時間 t と比較の on だけで決める。位相は t / 6 の小数部で、ループの頭と尻が一致する。off は「明部が白く潰れ暗部が黒く潰れる」、on は「太陽の周りも影の階調も残る」。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "Hable 曲線(A=0.15,B=0.50,C=0.10,D=0.20,E=0.02,F=0.30)を夕景の HDR 値へ適用し、off の単純な切り取りと比べる最小形。デモ本体は同じ計算をモニタの右半分だけに適用して左半分と並べる表示で、曲線そのものは同じ。 glslangValidator で頂点・フラグメント両段のコンパイルを確認した。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL 版と同じ計算を、定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。dxc(Linux版 v1.10、警告もエラー扱い)で VSMain/PSMain のコンパイルを確認した。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置き、Orientation を XY Plane、Size を 8 × 4.5、Rows 45・Columns 80 にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで time・loop・on を出し、time にキーを打つ",
        "Cd と value(効果の強さ)が書かれる。レンダーでは Cd を色・発光に回す",
      ],
      notes: "グリッドの各点に Cd(見た目の色)と value(効果の強さ)を書く。on を 0 にすると比較の off になり value は 0 になる。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
