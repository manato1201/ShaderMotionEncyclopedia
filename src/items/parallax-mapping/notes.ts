/* パララックスマッピング — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/parallax-mapping.glsl|.hlsl・houdini/parallax-mapping/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor:
    "カメラが横に動くと、レンガの面が目地より手前に残り、目地の奥が隠れる。板は平らなのに壁の厚みが感じられる。",
  caution:
    "視差を強くしすぎると参照位置が飛んで像が泳ぐ。scale は 0.03〜0.08 程度に抑え、斜め視点では弱める。",
  tips: [
    "ずらし量は視線の接線成分に比例させる",
    "高さの高い面ほど手前に見えるよう符号を合わせる",
    "目地に影の暗さを入れると深さが強調される",
    "視点を動かして初めて効果が分かるので、デモではカメラを横へ振る",
  ],
  methods: {
    three: {
      lang: "ts",
      notes:
        "ShaderMaterial に GLSL タブのソースをそのまま渡し、uTime と uOn(比較の on/off)を切り替える。光と霧の uniform はデモの舞台と共有している。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes:
        "デモが実際に使うソース。`//== vertex ==` と `//== fragment ==` の見出しで 2 段に分けて渡す。uOn=0 が比較の off。",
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
        "Geometry の中に Grid を置き、Orientation を XY Plane、Size を 8 × 4.5、Rows 90・Columns 160 にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで time・loop・on・intensity を出し、time にキーを打つ",
        "Cd と fx(効果の強さ)が書かれる。レンダーでは Cd を色・発光に回す",
      ],
      notes: "グリッドの各点に Cd(見た目の色)と fx(効果の強さ)を書く。on を 0 にすると比較の off の状態になる。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
