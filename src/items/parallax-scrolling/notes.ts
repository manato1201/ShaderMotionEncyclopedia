/* パララックススクロール — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/parallax-scrolling.glsl|.hlsl・houdini/parallax-scrolling/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "山はゆっくり、木はその倍、手前の柵は 3 倍の速さで左へ流れる。中央で走る人の足元を基準にすると、層ごとの速さの差が奥行きとして読める。比較を切ると全ての層が同じ速さになり、絵が平らになる。",
  caution: "層の繰り返し周期と移動量が合わないと、ループやスクロールの継ぎ目で絵が跳ぶ。速さの差を大きくしすぎると、近い層が目にうるさく酔いの原因になる。",
  tips: [
    "速さは距離の逆数に比例させると物理的に正しい視差になる",
    "各層は繰り返しの周期で配置し、画面外で巻き戻す",
    "一番近い層は少しぼかすと奥行きが強調される",
    "UI ではスクロール量に係数を掛けて層をずらす",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "時刻 t だけの式で姿勢が決まるので、シーク・コマ送り・比較でも同じ姿になる。比較の off は効果なしの形に切り替える。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "山・木・柵の層そのものではなく、近い層の進み具合で箱を運ぶ簡略版。デモでは使っていない。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL 版と同じ計算を、定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。先頭の // @verify 行が入口とプロファイルを示す。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Line SOP で 2 点を作る(0 番が主役、1 番が目標や基準)",
        "Attribute Wrangle(Run Over: Points)にこのコードを貼り、loop をスペアパラメータで出す",
        "Sphere を Copy to Points の左、ラングルを右の入力につなぐ",
      ],
      notes: "build.py は 3 つの時刻で値が期待どおりかと、球が 2 個コピーされることを確かめる作りになっている。",
      verified: true,
    },
  },
};
export default notes;
