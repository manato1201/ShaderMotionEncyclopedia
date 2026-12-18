/* 行ごとに過去を映すスリットスキャン — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/slit-scan-time-displacement.glsl|.hlsl・houdini/slit-scan-time-displacement/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "水平8帯の境界で、車の屋根・車体・車輪と、街灯の柱・店の看板・ビルの窓が段階的に横へずれて段差になる所を見る。奥の車線の車も同じように切れる。offはふつうの映像で車の形が正しい。",
  caution: "時刻のずれが大きいほど形の読み取りが難しくなる。記録を保持する分だけ記憶が要る。",
  tips: ["ずれの量で引き伸ばしを調整する", "動きの向きと行の向きを合わせる"],
  methods: {
    three: {
      lang: "ts",
      notes: "描き込んだ夕方の街並みと車のテクスチャを、水平8帯ごとに過去の時刻で合成する。背景も帯ごとにずれるので看板や街灯まで段差になる。ずれの大きさ(既定2.2秒)はラボで調整できる。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "水平8帯ごとに最大 2.2 秒過去の時刻で車を描き、帯の境界で車体が段差になってずれる最小形。車は10秒で2往復する。 glslangValidator で頂点・フラグメント両段のコンパイルを確認した。",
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
