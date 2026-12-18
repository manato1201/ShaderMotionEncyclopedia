/* ソフトボディ — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/soft-body-jelly.glsl|.hlsl・houdini/soft-body-jelly/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "on では半透明のゼリーの塊が皿で大きく潰れて側面が膨らみ、ぷるぷる震えながら形を取り戻して跳ねる。薄い残像3つは落下中の形。off では同じ球が形を変えずに跳ねる。潰れの遅れ(上の面が後から追いつく)が柔らかさを作る。",
  caution: "全体を一様に潰すだけだとゴムの塊に見える。高さによって潰れの位相をずらし、上の面ほど遅れて動かすと中身の重さが出る。振動は減衰させないと永遠に震える。",
  tips: [
    "潰れた分だけ横へ広げると柔らかく見える(デモは体積保存の近似)",
    "高さで位相をずらすと、波が伝わるような遅れが出る",
    "振動は exp(−kt) で減衰させ、数回で収める",
    "反発の跳ね上がりは潰れの戻りと同期させる",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "ゼリーの頂点を、高さごとの位相ずれと側面の膨らみ付きで潰して震わせる。最大の潰れ52%はGLSL/HLSL/VEXタブと共通。off は変形なしで跳ねる。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "主役の球を高さ依存の潰れ(最大52%)と減衰振動で変形させる最小形。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL 版と同じ計算を、定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。 dxc(Linux版 v1.10)でコンパイル確認済み。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Line(2 点)を置く(0 番が主役、1 番が基準)",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで loop・on を出す",
        "Copy to Points で球を置くと、跳ねの位置が見える",
      ],
      notes: "2 点のうち主役を跳ねと潰れで動かし、value に潰れ量を書く。on=0 で潰れが消える。",
      verified: true,
    },
  },
};
export default notes;
