/* ローアングル(見上げて大きく) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/low-angle-hero.glsl|.hlsl・houdini/low-angle-hero/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "on では台座の縁と柱の頭が画面の上部に集まり、被写体が空を背負って立つ。off の目の高さでは同じ被写体でも普通の大きさに見え、柱の頭は画面から外れる。",
  caution: "見上げすぎると顎や鼻の穴が目立ち、人物では不自然になる。仰角は 15〜25° が扱いやすく、それ以上は意図した誇張として使う。",
  tips: ["カメラの高さを被写体の膝より下に置くと、あおりがはっきり出る", "見る点を頭より少し下に置くと、頭が中心より上に来て大きく見える", "ゆっくり寄りながら下げると、迫力が増していく動きになる"],
  methods: {
    three: {
      lang: "ts",
      notes: "on は高さ 0.55→0.28・距離 3.8→3.1 で頭の近く(高さ 2.0)を見る。off は高さ 1.9 で同じ z から見る(見る点は高さ 1.7)。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "カメラの位置・見る点・画角を頂点シェーダーの中で時間から求め、ビュー行列と射影行列を組み立てる例。デモでは使っていないので、検証は最小の舞台(箱の列)で描き、時間を進めると絵が変わることを確かめている。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL 版と同じ計算を HLSL で書いたもの。射影は D3D の深度 0..1 に合わせてある。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
    houdini: {
      lang: "python",
      steps: [
        "Camera の ty に 0.55 → 0.28、tz に 3.8 → 3.1 のキーを打つ(補間は ease())",
        "見る点の Null(0, 2.0, 0)を Look At に指定し、頭の近くを見上げる",
      ],
      notes: "build.py はカメラを組み、ty が 0.55 から 0.28 へ下がり、tz が 3.8 から 3.1 へ寄ることを assert で確かめる形にしてある。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
  },
};
export default notes;
