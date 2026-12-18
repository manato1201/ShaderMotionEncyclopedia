/* 舞い上がる火の粉 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/embers-rising.glsl|.hlsl・houdini/embers-rising/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor:
    "火の粉は焚き火の上から細い点として立ち上がり、横に揺れながら明滅し、高くなるほど暗く赤くなって消える。手前の層は大きく速く、奥の層は小さく遅いので、奥行きが出る。",
  caution:
    "点を等速でまっすぐ上げると雨が逆流しているように見える。横揺れと明滅、大きさのばらつきが要る。上昇の周回数は整数にしないとループの継ぎ目で点が跳ぶ。",
  tips: [
    "格子ごとに開始位置と速さをハッシュでずらすと、点の列が一斉に動いて見えない",
    "高さで色を橙から赤へ、明るさを落とすと冷めていく感じが出る",
    "層を 3 枚重ねて大きさと速さを変えると、手前と奥の奥行きが出る",
    "火元のはじけは短く明るく、上昇は長く暗く、と役割を分けると自然になる",
  ],
  methods: {
    three: {
      lang: "ts",
      notes:
        "ShaderMaterial に GLSL タブのソースをそのまま渡し、uTime と uOn(比較の on/off)を切り替える。調整できるのは 火の粉の量(uEmberAmt)と 上昇の速さ(周/loop)(uRiseCycles)で、光と霧の uniform はデモの舞台と共有している。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes:
        "デモが実際に使うソース。`//== vertex ==` と `//== fragment ==` の見出しで 2 段に分けて渡す。夜空と木立の影の前に、格子ごとの点が上昇・横揺れ・明滅する火の粉を 3 層重ね、火元の明かりを下に置く。 uOn = 0 では「火の粉のない焚き火」になる。",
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
        "「スペアパラメータを作る」ボタンで time・loop・on・ember_amt・rise_cycles を出し、time にキーを打つ",
        "Cd がそのまま絵になる。レンダーでは発光(エミッション)に回すと板の絵として光る",
      ],
      notes: "グリッドの各点に Cd(絵の色)と effect(on/off の色の差の大きさ)を書く。on を 0 にすると「火の粉のない焚き火」になる。",
      verified: true,
    },
  },
};
export default notes;
