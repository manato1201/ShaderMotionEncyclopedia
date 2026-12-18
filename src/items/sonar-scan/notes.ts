/* ソナースキャン — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/sonar-scan.glsl|.hlsl・houdini/sonar-scan/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "明るい扇が反時計回りに回り、扇が通った直後の地形と目標の点がいちばん明るく、扇から離れるほど暗く沈む。距離の輪と方位の目盛りで、目標までの距離と向きが読める。",
  caution: "残光を長くしすぎると画面全体が光ったままになり、掃引の意味が消える。目標の点は掃引が通った瞬間にだけ強く光らせ、常時点灯させないと探知らしくなる。",
  tips: [
    "明るさは掃引からの角度差を年齢として exp で減衰させる。線形に落とすより残光らしい",
    "地形は元の絵の明るさを緑の濃淡に変える。色を残すと探知画面に見えない",
    "掃引の扇の先端だけ明るい線にすると、回転の向きが一目で分かる",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "コンソールの丸い画面に地形の絵を貼り、GLSL タブのシェーダーで掃引と残光を掛ける。つまみやランプは舞台の小道具で組む。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "デモが実際に使っているソース。掃引からの角度差を年齢として残光を減衰させる。uOn = 0 で地形だけの暗い画面。",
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
        "「スペアパラメータを作る」ボタンで amount・sweep を出す",
        "effect が残光の明るさ、Cd が緑の表示色",
      ],
      notes: "格子の点ごとに掃引からの角度差と残光の明るさを effect に出す。hython 22.0.506 で build.py を実行して確認済み。",
      verified: true,
    },
  },
};
export default notes;
