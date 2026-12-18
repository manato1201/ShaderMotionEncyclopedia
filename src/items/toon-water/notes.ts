/* トゥーン水 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/toon-water.glsl|.hlsl・houdini/toon-water/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "水面が浅い所は明るい水色、深い所は濃い青の帯に分かれ、岩と杭の周りには白い泡の輪が広がっては消える。波の明るい帯も段階で刻まれ、アニメの水らしく見える。",
  caution: "段階を細かくしすぎると滑らかな水と変わらなくなる。泡の輪は物からの距離で作るので、物が動く場合は距離の計算を更新する必要がある(深度テクスチャを使う方法もある)。",
  tips: [
    "色は深さの目安(中心からの距離や深度)を段階に量子化して引く",
    "泡は物からの距離の帯を、時刻で広げて薄くすると波打ち際らしくなる",
    "波の明るさも段階に刻むと、色の帯と喧嘩せずに統一感が出る",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "水面の板に GLSL タブのシェーダーを掛け、岩と杭の位置はシェーダー内の定数で、距離の帯で泡の輪を作る。背景は夕景の板。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "デモが実際に使っているソース。色の量子化と距離の帯の泡。uOn = 0 で滑らかな水面。",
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
        "「スペアパラメータを作る」ボタンで amount・steps を出す",
        "effect が色の段階(0..1)、Cd が水の色",
      ],
      notes: "格子の点ごとに色の段階と泡の帯を effect に出す。hython 22.0.506 で build.py を実行して確認済み。",
      verified: true,
    },
  },
};
export default notes;
