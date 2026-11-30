/* 放射状のぼかし(勢い) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/radial-blur.glsl|.hlsl・houdini/radial-blur/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "枠に吊った板には、通路の奥を向いたカメラの絵が映る。on では画面の端を通り過ぎる箱ほど長く尾を引き、中心の奥の箱はくっきりしたまま。光る箱の尾は中心から外へ伸びる線になる。off は同じ絵がそのまま映り、速さは箱の動きでしか分からない。",
  caution: "読む点の数が少ないと、尾が何重にも重なった像に割れる。読む幅は中心からの距離に比例するので、画面の端ほど点の間隔が開き、割れが目立つ。中心を主役の位置に合わせないと、見せたい物までぼける。画面全体に掛けると 1 画素あたり点の数だけ絵を読むので、解像度を落とした絵に掛けることが多い。",
  tips: [
    "読む位置は 中心 + (uv − 中心) × (1 − 強さ × i ÷ (数 − 1))。強さは中心までの距離に対する割合",
    "放射の向きに並ぶ模様は変わらず、同心円の模様だけが薄まる(Houdini の確かめでは、同心円のばらつき 0.355 → 0.057、放射の模様の差 0.0008)",
    "ループの中では勾配を使わない読み方(GLSL は textureLod、HLSL は SampleLevel)にする",
    "明るい所(1 を超える色)の尾が目立つので、線形の HDR の絵に掛けると勢いが出る",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "通路の奥を向いたカメラの絵を 320 × 200 の描画先へ描き、その絵に GLSL タブのシェーダーを掛けた板を置く。板が描かれる直前(onBeforeRender)に描画先を描き直すので、比較の左右や舞台裏でも同じ時刻の絵になる。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "デモが実際に使っているソース。uBlurOn = 0 で 1 点だけ読む(比較の off)。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "dxc で vs_6_0 / ps_6_0 としてコンパイルを確認(警告もエラー扱い)。頂点シェーダーは SV_VertexID から全画面の三角形を作る。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置く(Size 4 × 4・Rows 161・Columns 161)",
        "Attribute Wrangle(Points)で模様の色 Cd を作る(確かめでは同心円と放射の 2 通り)",
        "もう 1 つ Attribute Wrangle(Points)を置き、入力 0 と 1 の両方に模様のノードをつないで、このコードを貼る",
        "「スペアパラメータを作る」ボタンで center・strength・samples を出す(strength 0.3・samples 16)",
      ],
      notes: "hython(Houdini 22.0)で組んで cook し、中心の点の色が変わらないこと、半径 0.9〜1.8 の点で同心円の模様のばらつきが 0.355 → 0.057 に下がること、放射の模様は差の平均 0.0008 でほとんど変わらないことを確かめている(houdini/radial-blur/build.py)。",
      verified: true,
    },
  },
};
export default notes;
