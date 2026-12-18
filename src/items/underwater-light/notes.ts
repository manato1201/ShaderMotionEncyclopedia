/* 水中の光 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/underwater-light.glsl|.hlsl・houdini/underwater-light/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor:
    "光の柱は水面側で明るく、底へ行くほど散って弱くなる。底の網目は柱とは別の速さで揺れるので、水面の波が光を集めたり散らしたりしているように見える。泡と魚が柱を横切ると、光の中だけ明るく浮かぶ。",
  caution:
    "柱の帯を等間隔・等幅にするとブラインド越しの光に見える。幅と間隔をノイズで崩し、角度も場所で少し変えること。青を強くしすぎると全体が単色に潰れるので、底の砂色など補色寄りの要素を残す。",
  tips: [
    "柱は「斜め座標の帯 × 縦の減衰 × 横の包絡」の積で作ると調整しやすい",
    "コースティクスは sin の干渉 3 方向を重ねて pow で締めると網目らしくなる",
    "時間係数はすべて整数倍にして 8 秒ループの頭と尻を一致させる",
    "泡や魚など手前の実物を置くと、光の柱の奥行きが読み取れる",
  ],
  methods: {
    three: {
      lang: "ts",
      notes:
        "ShaderMaterial に GLSL タブのソースをそのまま渡し、uTime と uOn(比較の on/off)を切り替える。泡・海藻・魚はデモ側で時間の関数として動かす。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes:
        "デモが実際に使うソース。`//== vertex ==` と `//== fragment ==` の見出しで 2 段に分けて渡す。背景の板に深さグラデーション・光の柱・底の網目を描く。uOn = 0 では柱と網目が消え、濁った青だけになる。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL 版と同じ計算を、定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置き、Orientation を XY Plane、Size を 8 × 4.5、Rows 45・Columns 80 にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで time・loop・effect_on・ray_intensity・caustic を出し、time にキーを打つ",
        "Cd を発光(エミッション)に回すと、水中の光の板としてレンダーできる",
      ],
      notes: "グリッドの各点に Cd(深さの色+光の柱+底の網目)と amount(柱と網目の明るさ)を書く。effect_on を 0 にすると濁った青だけになる。",
      verified: true,
    },
  },
};
export default notes;
