/* ミー散乱の前方集中 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/mie-forward-scattering.glsl|.hlsl・houdini/mie-forward-scattering/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "太陽の周りの明るい暈と、太陽側の雲の縁が強く光る銀の縁を見る。雲は 3D ノイズの体積レイマーチング(視線 56 歩・光 6 歩)で、on は g=0.82 の前方散乱、off は g=0 の等方散乱で暈が消え雲が青灰色に沈む。",
  caution: "粒子径と波長の比で散乱の形が大きく変わる。吸収のある粒子では色がつく。g を上げ過ぎると前方だけが白く飛ぶ。",
  tips: ["前方を明るくする", "白さを保つ", "暈は太陽の近くに集める"],
  methods: {
    three: {
      lang: "ts",
      notes: "kit/clouds の体積雲に Henyey-Greenstein 位相関数を組み合わせ、太陽側の縁と暈を光らせる。off は g=0 の等方散乱。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "太陽方向とのなす角からHenyey-Greenstein位相関数を評価して暈の明るさを求め、雲の白さと分ける。off はg=0の等方散乱で暈が消え雲も青灰色になる。",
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
        "スペアパラメータ time・loop・on・g を出し、time にキーを打つ (on は 1 が技法側、0 が比較側)",
        "Cd と value が書かれるので、レンダーでは Cd を発光に回すと結果が見える",
      ],
      notes: "グリッドの各点でGLSL版と同じ計算をし、value と Cd を書く。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
