/* すりガラスのぼけた透過 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/walter-rough-btdf.glsl|.hlsl・houdini/walter-rough-btdf/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "発光球や人影の輪郭が粗さで溶ける所を見る。明るさと色は保たれることも確かめる。",
  caution: "屈折率の比と分布の組み合わせでエネルギー規格化が要る。全反射側の扱いを誤ると暗くなる。",
  tips: ["ぼけと明るさを両立させる", "全反射側を確認する"],
  methods: {
    three: {
      lang: "ts",
      notes: "窓の向こうの景色を描画先へ描き、ガラスの板で粗さに応じた円盤状のぼかしを掛ける。粗さはループで往復する。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "GGX型の傾き分布から16標本の屈折ずれを取り、向こうの景色を平均する近似。粗さは時間で0.45〜0.85を往復する。off はずれなしで鮮明。",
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
        "スペアパラメータ time・loop・on・roughness を出し、time にキーを打つ (on は 1 が技法側、0 が比較側)",
        "Cd と value が書かれるので、レンダーでは Cd を発光に回すと結果が見える",
      ],
      notes: "グリッドの各点でGLSL版と同じ計算をし、value と Cd を書く。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
