/* 誤差拡散ディザ — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/error-diffusion-dithering.glsl|.hlsl・houdini/error-diffusion-dithering/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "額縁の夕焼けの湖で、空の階調・雲・山の重なり・水面の映り込みに応じて黒点の密度が変わる所を見る。off の単純な二値化では中間調が潰れて山と空がつながる。",
  caution: "処理順序に依存し並列化しにくい。模様に虫のような癖が出ることがある。",
  tips: ["誤差を近傍へ配る", "局所平均を保つ"],
  methods: {
    three: {
      lang: "ts",
      notes: "GLSL版の誤差拡散シェーダーを板に貼る最小構成。uniformはuTime・uLoop・uOn・uThreshold。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "24×18画素の濃淡を走査順に二値化し、誤差をFloyd-Steinberg配分(7/16・3/16・5/16・1/16)で隣へ回す実計算。off はしきい値だけの二値化で階調が潰れる。",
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
        "スペアパラメータ time・loop・on・threshold を出し、time にキーを打つ (on は 1 が技法側、0 が比較側)",
        "Cd と value が書かれるので、レンダーでは Cd を発光に回すと結果が見える",
      ],
      notes: "グリッドの各点でGLSL版と同じ計算をし、value と Cd を書く。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
