/* カールノイズの粒子 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/curl-particles.glsl|.hlsl・houdini/curl-particles/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "on では、立ちのぼる粒が高さとともに横へ運ばれても、柱全体にむらなく散ったまま、ねじれるように流れる。off(ノイズの勾配で押す)では、粒がところどころ縦の筋に寄り集まり、その間が空く。どちらも生まれた所は同じで、上へ行くほど違いが大きい。",
  caution: "ここではずれを「その高さの場 × 年齢」で決めていて、場に沿って積分してはいない。そのため粒は本物の流線をたどらず、渦を何周も回ることはない(大きな渦を回すなら、毎フレーム速度を足していく作りにする)。curl を中心差分で求めるとノイズを 1 点あたり 18 回読むので、頂点の多い粒には重い。",
  tips: [
    "curl ψ = (∂ψz/∂y − ∂ψy/∂z, ∂ψx/∂z − ∂ψz/∂x, ∂ψy/∂x − ∂ψx/∂y)。ψ は同じノイズを成分ごとにずらした座標で読めば 3 つ作れる",
    "回転の場は発散が 0 になる(Houdini の確かめでは 発散 ÷ 速さ が curl 0.025、勾配の流れは 5.9)",
    "年齢 = fract(t ÷ 寿命 + 粒ごとの乱数)。寿命をループ秒数の約数にすると、頭と尻がつながる",
    "場を時間で円を描くように動かすと、流れの形が変わり続けても 1 周で元に戻る",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "小さな多面体を InstancedMesh で 2600 個描き、ShaderMaterial に GLSL タブのソースをそのまま渡す。位置はシェーダーが gl_InstanceID と uTime だけで決める。InstancedMesh は S.track に登録して、行列の資源も破棄する。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "デモが実際に使っているソース。uCurlOn = 0 で、1 つ目のノイズの勾配をずれにする(比較の off)。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "dxc で vs_6_0 / ps_6_0 としてコンパイルを確認(警告もエラー扱い)。粒の番号は SV_InstanceID で受け取る。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "点を用意する(確かめでは Detail の Attribute Wrangle で 16 × 16 × 16 の格子の点を作った。間隔 0.05)",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで freq・eps を出す(freq 1.3・eps 0.01)",
        "v@v が curl の速度、v@v_grad が比べる用の勾配の速度になる",
      ],
      notes: "hython(Houdini 22.0)で組んで cook し、格子の内側 2744 点で速度の発散を中心差分で求め、発散の平均 ÷ 速さの平均が curl で 0.025、勾配の流れで 5.9 になることを確かめている(houdini/curl-particles/build.py)。VEX の noise() を使うので、場の形はシェーダーと同じにはならない。",
      verified: true,
    },
  },
};
export default notes;
