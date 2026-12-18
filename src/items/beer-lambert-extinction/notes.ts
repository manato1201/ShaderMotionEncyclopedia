/* 霧・水の中で光が指数的に弱まる(ベール・ランベルト) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/beer-lambert-extinction.glsl|.hlsl・houdini/beer-lambert-extinction/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "奥の灯りの明るさの減り方を見る。onでは距離が増すほど減り方が緩やかになり、最後までかすかに残る。offでは一定の量ずつ暗くなり、ある距離で完全に消える。",
  caution: "散乱で戻ってくる光はこの則だけでは扱えない。係数は波長ごとに異なるため、水中では赤から先に消えて青緑が残る。",
  tips: ["透過率 exp(-σd) で灯り・霧・水の濃さを統一できる", "色ごとに係数を変えると水中の色づきになる"],
  methods: {
    three: {
      lang: "ts",
      notes: "桟橋に沿って7基の灯りを置き、明るさを距離の関数で決める。onは exp(-σd)、offは max(0, 1-σd) で、半透明の霧の層も同じ透過率で重ねる。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "奥へ並ぶ 7 基の灯りの明るさを、on では exp(-σd)(σ=0.34)、off では線形 max(0,1-σd) で決める最小形。 glslangValidator で頂点・フラグメント両段のコンパイルを確認した。",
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
