/* モザイク(ピクセル化) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/pixelate-mosaic.glsl|.hlsl・houdini/pixelate-mosaic/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "升目が粗くなるにつれて花瓶や果物の輪郭が階段状になり、棚の瓶やカップの湯気のような細部が消える。細かい色の変化は升目ごとの平均ではなく中心 1 点の色で決まる。升目の数はループの中でゆっくり増減する。",
  caution: "中心 1 点だけを読むので、細い線や小さい物は升目の中で消えたり現れたりする。安定させたいときは升目内の平均を取る。",
  tips: [
    "座標に升目の数を掛けて floor し、0.5 を足して升目の数で割って戻すのが中心を読む形",
    "縦の升目数は画面の縦横比に合わせると、升目が正方形になる",
    "升目を時間で変えると、解像度が上下する演出になる",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "花瓶と果物の静物を描画先へ描き、その絵に GLSL を掛けた板を置く。升目数は uPhase で増減する。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "デモが実際に使っているソース。座標を升目へ丸めて中心の色を読む。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL 版と同じ座標の丸め。dxc(vs_6_0 / ps_6_0)でコンパイルを確認した(警告もエラー扱い)。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置き、Orientation を XY Plane、大きさを 1.0×1.0 にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "スペアパラメータ cells を出す",
      ],
      notes: "格子の点の位置を升目へ丸め、升目ごとの色を Cd に入れる。hython(Houdini 22.0)で組んで cook し、build.py の確認を通した。",
      verified: true,
    },
  },
};
export default notes;
