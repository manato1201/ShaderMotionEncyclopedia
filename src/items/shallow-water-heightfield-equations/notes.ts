/* 水面の波と岸での反射 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/shallow-water-heightfield-equations.glsl|.hlsl・houdini/shallow-water-heightfield-equations/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "波紋が岸で跳ね返り、戻った波と広がる波が重なって模様が複雑になるのを見る。浮かぶアヒルも波で揺れる。",
  caution: "波の速さは水深で決まる。格子が粗いと波が鈍り、反射も弱くなる。",
  tips: ["本格的には高さと流量の保存で波を進める。デモは鏡像波源による近似", "岸は反射、沖は吸収と使い分ける"],
  methods: {
    three: {
      lang: "ts",
      notes: "池に2秒ごとに石を落とし、波紋の輪を約0.95m/sで広げる。onでは岸で鏡像にした波源からの反射波も足して干渉を作り、offでは反射波を足さない。浅水方程式の数値計算ではなく鏡像法の解析的近似。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "波源と岸で鏡像にした波源の波を足し、反射と干渉を作る解析的近似の芯(浅水方程式の数値積分ではなく鏡像法)。uvを入力に芯の計算を行い、色と変位へ反映する。uOn=0が比較のoff。",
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
