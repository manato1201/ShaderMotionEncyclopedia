/* ペデスタル(真上に上げ下げ) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/pedestal-up-down.glsl|.hlsl・houdini/pedestal-up-down/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "on では被写体の大きさがほぼ変わらないまま、後ろの壁の横線が下がっていく。off のクレーンでは上がるにつれて寄るので、被写体が大きくなり、床の見える範囲も変わる。",
  caution: "真上の移動だけでは被写体が画面の中心から外れやすい。見る点を固定するか、被写体に合わせて少しだけ振るかを決めておく。背景に水平の目安がないと動きが読めない。",
  tips: ["x・z を固定し y だけを補間すると、前後の距離が変わらないことが保証できる(見る点までの距離は少し変わる)", "壁の横線や棚の段など、高さの目安を背景に置く", "クレーンとの違いは前後の移動の有無。比較で確かめる"],
  methods: {
    three: {
      lang: "ts",
      notes: "on は z=4.6 固定で y 0.65→3.1。off は同じ y の変化に z 4.6→3.4 の寄りを足したクレーン。",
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
        "Camera の ty にだけ 0.65 → 3.1 のキーを打つ(補間は ease())。tx・tz は固定する",
        "見る点の Null(0, 1.15, 0)を Look At に指定し、上がるにつれて俯きが増えるようにする",
      ],
      notes: "build.py はカメラを組み、ty が 0.65 から 3.1 へ単調に増え、tz は 4.6 のままことを assert で確かめる形にしてある。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
  },
};
export default notes;
