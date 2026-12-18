/* 選択範囲の破線(マーチングアンツ) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/marching-ants-selection.glsl|.hlsl・houdini/marching-ants-selection/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "夕景の写真の上に長方形の選択枠があり、白と黒の破線が枠を回るように流れる。枠の外は少し暗く落ち、四隅と辺の中央に小さな取っ手が付く。",
  caution: "破線の周期は画面の画素で決めると、拡大しても破線の大きさが変わらない。枠の座標で決めると拡大で破線も大きくなるので、用途で選ぶ。",
  tips: [
    "枠までの距離(SDF)が 0 の帯を破線にし、枠に沿った座標の位相を時刻でずらす",
    "白と黒を交互にすると、明るい絵でも暗い絵でも枠が読める",
    "枠の外を暗く落とすと、選択範囲の内側に目が行く",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "夕景の絵を板に映し、GLSL タブのシェーダーが選択枠と破線を描く。枠はゆっくり大きさが変わる。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "デモが実際に使っているソース。長方形 SDF の帯を破線にし位相を流す。uOn = 0 で写真のまま。",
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
        "「スペアパラメータを作る」ボタンで amount・phase を出す",
        "effect が枠の帯の破線(0/1)、Cd が白黒の表示色",
      ],
      notes: "格子の点ごとに枠までの距離と破線の明暗を effect に出す。hython 22.0.506 で build.py を実行して確認済み。",
      verified: true,
    },
  },
};
export default notes;
