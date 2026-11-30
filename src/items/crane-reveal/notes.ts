/* クレーンで見せる — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/crane-reveal.glsl|.hlsl・houdini/crane-reveal/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "最初は画面いっぱいの暗い壁と、天端の細い光の線だけ。カメラが上がり始めると光の線が画面の下へ沈み、その向こうから台座の上の作品と、囲む柱の半円がせり上がるように現れる。off では同じように下を向いていくのに、高さが変わらないので壁の面しか映らない。",
  caution: "見る点を動かさずに高さだけを上げると、主役が画面の下へ逃げてしまう。逆に俯角だけを変える(ティルト)と、遮る物の向こうは見えない。上がる速さはイージングで始まりと終わりを遅くし、最後に少し止まって全体を見せる時間を取る。",
  tips: [
    "高さと見る点を同じ進み具合 u で補間すると、上がるほど自然に俯角が増える",
    "手前に遮る物(壁・塀・草むら)を置くと、上がった瞬間に場面が開く気持ちよさが出る",
    "遮る物の天端に細い光や色の線を入れると、画面の下へ沈んでいく動きが読みやすい",
    "実機のクレーンは腕が弧を描くので、少し前後にも動く。ここでは見やすさのため直線で上げている",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "デモは craneProgress で進み具合 u を求め、applyCrane(on)/ applyTiltOnly(off)を呼んでいるだけ。向き(lookAt)はビューアが S.target へ向ける。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "カメラの行列を使わず、頂点シェーダーの中で位置と見る点を補間してビュー行列を組む例。デモでは使っていないので、検証は最小の舞台(箱の列)で描き、時間を進めると絵が変わることを確かめている。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL 版と同じ計算を HLSL で書いたもの。dxc で vs_6_0 / ps_6_0 としてコンパイルを確認。射影は D3D の深度 0..1 に合わせてある。",
      verified: true,
    },
    houdini: {
      lang: "python",
      steps: [
        "Camera と、見る点にする Null を作る",
        "Camera の Translate Y・Z(ty・tz)に 2 つのフレームでキーを打つ(1.05 → 5.4、4.4 → 4.8。補間は ease())",
        "Null の ty・tz にも同じフレームでキーを打つ(手前の壁 → 奥の台座)",
        "Camera の Look At(lookatpath)に Null を入れる。向きは毎フレーム Null を向く",
      ],
      notes: "hython(Houdini 22.0)で組み、5 つのフレームでカメラの向き(worldTransform の −Z)が Null を向くこと、高さと俯角が単調に増えること、台座への視線が壁の面を通る高さが 2.2 未満(隠れる)から 2.2 超(見える)に変わることを確かめている(houdini/crane-reveal/build.py)。",
      verified: true,
    },
  },
};
export default notes;
