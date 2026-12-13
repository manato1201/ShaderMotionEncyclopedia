/* 肩越しの構図(オーバーショルダー) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/over-shoulder-shot.glsl|.hlsl・houdini/over-shoulder-shot/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "on では画面左下に手前の人物の肩と頭が大きく入り、その向こうに相手が立つ。off では相手だけが中央に来て、誰と向き合っているのかが分からなくなる。",
  caution: "手前の肩が大きすぎると相手を隠し、小さすぎるとただの前景になる。肩は画面の 1/4〜1/3、相手の顔は肩と反対側の三分割の位置に置く。",
  tips: ["カメラは手前の人物の肩の少し上・少し横に置く", "相手の目線の高さにカメラを合わせると、会話の対等さが出る", "ゆっくり寄ると、会話の緊張が増す方向に働く"],
  methods: {
    three: {
      lang: "ts",
      notes: "カメラは手前の人物の肩の外側(-0.55, 1.62)から相手(0.25, 1.35, -2.6)を見る。off は手前の人物を画面外へ移し、カメラを中央に置く。",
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
        "Camera を手前の人物の肩の上(-0.55, 1.62, 3.4)に置き、tz に 3.4 → 2.9 のキーを打つ",
        "見る点の Null を相手の顔(0.25, 1.35, -2.6)に置き、Look At に指定する",
      ],
      notes: "build.py はカメラを組み、tz が 3.4 から 2.9 へ寄り、tx・ty は肩の上の位置のままことを assert で確かめる形にしてある。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
  },
};
export default notes;
