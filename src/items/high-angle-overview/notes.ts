/* ハイアングル(見下ろして全体を) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/high-angle-overview.glsl|.hlsl・houdini/high-angle-overview/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "on では 3 人の位置関係と柱の並びが一度に見え、誰がどこにいるかが分かる。off の目の高さでは手前の人が奥の人を隠し、全体の配置は読めない。",
  caution: "見下ろしすぎると人物が小さくなり、表情や仕草が読めなくなる。俯角 30〜45° が、配置と人物の両方が読める範囲。",
  tips: ["俯角はカメラの高さと距離の比で決まる。tan(俯角)=高さの差/水平距離", "横へゆっくり動くと、配置の奥行きが視差で補われる", "真上(トップダウン)との違いは、物の高さがまだ読めること"],
  methods: {
    three: {
      lang: "ts",
      notes: "on は高さ 5.6・z 4.6 で x -3.4→3.4 と横へ動く。off は高さ 1.6・z 6.4。",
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
        "Camera の tx に -3.4 → 3.4 のキーを打ち、ty 5.6・tz 4.6 は固定する(補間は ease())",
        "見る点の Null(0, 0.7, -0.6)を Look At に指定する",
      ],
      notes: "build.py はカメラを組み、tx が -3.4 から 3.4 へ単調に増え、ty は 5.6 のままことを assert で確かめる形にしてある。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
  },
};
export default notes;
