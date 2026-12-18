/* バレットタイム(止まった瞬間をカメラが巡る) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/bullet-time-camera-decoupling.glsl|.hlsl・houdini/bullet-time-camera-decoupling/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "反り返る人形と空中の玉が止まったまま、見える角度だけが変わる所を見る。offでは人形が跳び続けカメラは固定される。",
  caution: "実写では多数の視点の素材か三次元再構成が要る。視点の間隔が粗いと移動が段差になる。",
  tips: ["視点の間隔を細かくする", "被写体の倍率を零に近づける"],
  methods: {
    three: {
      lang: "ts",
      notes: "跳躍姿勢の人形と玉を頂点の位相で凍結し、カメラだけを1ループで1周させる。offは被写体が通常時間で跳ぶ。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "被写体の時刻とカメラの時刻を分離するバレットタイムの芯。onは被写体時刻を凍結し、カメラ角度だけが巡る。uvを入力に芯の計算を行い、色と変位へ反映する。uOn=0が比較のoff。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL版と同じ芯の計算を、定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。dxcでコンパイル確認済み。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置き、Orientation を XY Plane、Size を 4 × 2.25、Rows 45・Columns 80 にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "スペアパラメータ time・loop・on・amount を出し、time にキーを打つ",
        "Cd が色、value が芯の量になる。on を 0 にすると比較の off になる",
      ],
      notes: "グリッドの各点をuvとして同じ芯の計算を評価し、Cdに色、valueに芯の量、変位を点位置へ書く。on=0が比較のoff。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
