/* ポーズ・トゥ・ポーズ — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/pose-to-pose.glsl|.hlsl・houdini/pose-to-pose/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";
const notes: ItemNotes = {
  lookFor: "半透明の残像がしゃがみ・伸び上がり・着地・回復のキーポーズで弧に沿って並び、中央の実体が空中のポーズで止まる。onではポーズで一瞬止まってから一気に移り、off の等速補間では同じポーズを通っても漂って見え、跳躍の意図が弱い。",
  caution: "キーポーズ自体のシルエットが弱いと、補間を工夫しても動作が読めない。止める時間と移る時間の配分が緩急を決めるので、等間隔にキーを置かないことが芯。",
  tips: [
    "まずキーポーズだけを並べて動作が読めるか確かめる",
    "ポーズで止める時間を作り、移る時間は短くする",
    "しゃがみと着地で縦に潰し、伸び上がりで伸ばす",
  ],
  methods: {
    three: { lang: "ts", notes: "6つのキーポーズの表を持ち、on では止めてから移る補間、off では等速補間で姿勢を決める。キーポーズ4つ分は半透明の残像として弧に沿って並べ、設計したポーズの列を見せる。", verified: true },
    glsl: { lang: "glsl", notes: "人物そのものではなく、同じ時間の式で箱を動かす簡略版。デモ本体の人物や物の動きは TypeScript 側の同じ状態関数で決める。", verified: true },
    hlsl: { lang: "hlsl", notes: "GLSL 版と同じ計算を、定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。", verified: true },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置き、Orientation を XY Plane、Size を 4 × 2.25、Rows 45・Columns 80 にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで time・loop・amount・on を出し、time にキーを打つ",
        "Cd を色として表示し、value で効果の強さの分布を確かめる",
      ],
      notes: "グリッドの各点を同じ時間の式でずらし、状態の色を Cd、明るさを value に書く。on を 0 にすると比較の off の動きになる。",
      verified: true,
    },
  },
};
export default notes;
