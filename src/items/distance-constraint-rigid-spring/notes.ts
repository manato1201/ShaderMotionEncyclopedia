/* 伸びない鎖・ロープ(距離拘束) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/distance-constraint-rigid-spring.glsl|.hlsl・houdini/distance-constraint-rigid-spring/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "揺れる鎖の輪と輪の間隔を見る。onではどこでも一定で、offでは寄り集まって輪自体がゴムのように伸びる。HUDの間隔の範囲が実測値。",
  caution: "剛体型は他の拘束と競合すると震動の原因になる。ばね型は硬さと安定性の調整が要る。",
  tips: ["競合する拘束には優先度を付ける", "ばねの硬さは刻み幅と合わせて調整する"],
  methods: {
    three: {
      lang: "ts",
      notes: "柱の間の鎖を弧長で等間隔に並べ直すのが on、媒介変数のまま寄り集めるのが off。中央に重りを吊るして揺らす。拘束ソルバではなく等間隔配置で距離保持を見せる近似。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "21節の鎖を距離拘束の反復緩和で解く。両端を固定し、各節間を静止長へ寄せる反復で間隔が一定に保たれる。off はたるみが時間で変わり間隔が伸縮する。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL版と同じ計算を定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。dxcでコンパイル確認済み。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置き、Orientation を XY Plane、Size を 8 × 4.5、Rows 45・Columns 80 にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "スペアパラメータ time・loop・on・rest_length を出し、time にキーを打つ (on は 1 が技法側、0 が比較側)",
        "@P が技法の位置へ移り Cd・value・pscale が書かれる。Copy to Points で球を置くと形が見える",
      ],
      notes: "グリッドの各点をGLSL版と同じ計算で技法の位置へ移し、Cd・value・pscale を書く。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
