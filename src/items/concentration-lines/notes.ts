/* 集中線 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/concentration-lines.glsl|.hlsl・houdini/concentration-lines/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "夕日の周りだけ線が空き、画面の縁から中心へ黒い線が集まる。線は等間隔ではなく、太いもの・短いもの・欠けたものが混ざる。時間が進むと線の内側の端が中心へ寄っては戻り、吸い込まれる感じが出る。",
  caution: "中心を画面の真ん中に固定すると、主役が端にある絵では視線が外れる。中心は主役の位置に合わせる。線を太くしすぎると絵が線に埋もれ、細すぎると縮小表示で消えるので、表示サイズで太さを決める。",
  tips: [
    "角度を区画に割り、区画番号のハッシュで有無・長さ・太さを決めると、等間隔の放射線にならない",
    "中心付近は半径のしきい値で空ける。空きの縁も区画ごとにばらすと円形に切り抜いた感じが消える",
    "線の流れは半径方向の位相を時刻でずらす。角度方向に回すと渦巻きになって意味が変わる",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "夕景の絵を板に映し、GLSL タブのシェーダーを掛ける。絵は NoColorSpace で読み、表示色のまま線を重ねて出力で線形へ戻す。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "デモが実際に使っているソース。角度の区画ハッシュで線の有無・内端・太さを決める。uOn = 0 で元の絵。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL と同じ計算を全画面三角形で書いた。dxc(Linux 版)で vs_6_0 / ps_6_0 のコンパイルを確認した。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置く(Size 4 × 4・Rows 81・Columns 81)",
        "Attribute Wrangle(Points)を置き、このコードを貼る",
        "「スペアパラメータを作る」ボタンで amount・density を出す",
        "effect が線のマスク、Cd が線を重ねた色。中心付近は effect が 0 になる",
      ],
      notes: "格子の各点で角度区画のハッシュと線のマスクを計算し、effect と Cd に出す。hython 22.0.506 で build.py を実行して確認済み。",
      verified: true,
    },
  },
};
export default notes;
