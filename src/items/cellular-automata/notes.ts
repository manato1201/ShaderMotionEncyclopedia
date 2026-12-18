/* セルオートマトン — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/cellular-automata.glsl|.hlsl・houdini/cellular-automata/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";
const notes: ItemNotes = {
  lookFor: "中央のパルサーは周期3で開いて閉じ、グライダーと軽量宇宙船は滑って進み、ブリンカーやヒキガエルは形を変えながら同じ場所にとどまる。生まれたてのセルは橙、生き残ったセルは青緑。単純な近傍規則だけなのに、塊が移動したり消えたりするのが見どころ。",
  caution: "初期配置を完全な乱数にすると、すぐ崩れて模様として読めなくなる。グライダーや振動子など知られた配置を置くと規則の面白さが伝わる。格子の端の扱い(巻き戻し/壁)で結果が変わる。",
  tips: [
    "規則は B3/S23 のように誕生と生存の近傍数で書くと調整しやすい",
    "世代の更新は一定間隔で切り替え、補間しない方が規則が読み取れる",
    "セルの年齢で色を変えると、長生きした塊が見える",
  ],
  methods: {
    three: { lang: "ts", notes: "TypeScript 側で 48×32 の格子を B3/S23 で24世代分あらかじめ計算し、テクスチャとして板に貼る。off では初期配置で止める。", verified: true },
    glsl: { lang: "glsl", notes: "ハッシュで作った初期配置に対して近傍8セルの生存数を数え、B3/S23 の次世代を1回だけ評価して表示する簡略版。デモ本体の世代交代は TypeScript 側の計算。", verified: true },
    hlsl: { lang: "hlsl", notes: "GLSL 版と同じ計算を、定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。 dxc(Linux版 v1.10)でコンパイル確認済み。", verified: true },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置き、Orientation を XY Plane、Size を 4 × 2.25、Rows 45・Columns 80 にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで time・loop・amount・on を出し、time にキーを打つ",
        "Cd を色として表示し、value で効果の強さの分布を確かめる",
      ],
      notes: "グリッドの各点で近傍規則を1回評価し、セルの色を Cd、生存を value に書く。on を 0 にすると初期配置のままになる。hython では cook まで通るが、値の確認(build.py の検査)が通っていない。",
      verified: false,
    },
  },
};
export default notes;
