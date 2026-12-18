/* 積雪 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/snow-accumulation.glsl|.hlsl・houdini/snow-accumulation/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor:
    "雪は面全体に均一には付かず、屋根の斜面・岩の天面・松の枝の上側から白くなり、垂直な壁にはほとんど残らない。境界はノイズで崩れているので、積もり始めはまだらで、量が増えるほど厚みも増して輪郭が丸くなる。",
  caution:
    "法線の Y だけで判定すると、斜面の雪が不自然に薄くなる場合がある。実際のゲームでは雪の量を天候システムと連動させ、足跡や溶け残りは別マスクで足す。厚みを押し出しすぎると元の形状が潰れる。",
  tips: [
    "上向き判定のしきい値を下げると斜面にも積もり、上げると天面だけに残る",
    "境界にワールド空間のノイズを混ぜると、UV の継ぎ目で雪の縁が割れない",
    "きらめきは視線と法線のハッシュで出すと、カメラを動かしたときに雪面が光る",
    "積雪量は 0→1 で境界と厚みの両方を動かすと、降り積もる過程が見える",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "GLSL タブのソースをそのまま ShaderMaterial に渡し、uTime・uOn(比較)・uAmount をデモから駆動する。光と霧の uniform は舞台と共有する。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "デモが実際に使うソース。`//== vertex ==` と `//== fragment ==` の見出しで 2 段に分けて渡す。",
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
        "「スペアパラメータを作る」ボタンで time・loop・amount・on を出し、time にキーを打つ",
        "Cd が色、effect が効果の強さ。on を 0 にすると比較の off の状態になる",
      ],
      notes: "グリッドの各点に Cd(色)と effect(効果の強さ)を書き、必要な項目では @P も動かす。時間の係数は整数周期なので loop 秒で頭と尻が一致する。",
      verified: true,
    },
  },
};
export default notes;
