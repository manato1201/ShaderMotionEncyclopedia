/* 引いて見せる(プルバック) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/pull-back-reveal.glsl|.hlsl・houdini/pull-back-reveal/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "on では最初は画面の外にあった手前左右の柱が端から入ってきて、奥の柱列と輪も順に見えてくる。off のズームアウトでは画角が広がるだけで手前の柱は入ってこず、空間を抜ける感じが出ない。",
  caution: "引く速さが速いと被写体が急に小さくなり、置いていかれた印象になる。終わりの構図で何を見せるかを先に決め、そこから逆算して始まりの距離を決める。",
  tips: ["終わりの全景を先に決め、始まりはその一部を切り取る", "少し上がりながら引くと、床の広がりも同時に見せられる", "手前に柱や扉枠を置くと、それが画面に入る瞬間が転換の合図になる"],
  methods: {
    three: {
      lang: "ts",
      notes: "on は前後 z 2.2→6.0 と高さ 1.45→2.6 を同時に補間。off は位置固定で FOV 40°→78°。",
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
        "Camera の tz に 2.2 → 6.0、ty に 1.45 → 2.6 のキーを同じフレームで打つ(補間は ease())",
        "Focal Length(focal)は 35 のまま変えない",
        "見る点の Null(0, 1.2, -0.3)を Look At に指定する",
      ],
      notes: "build.py はカメラを組み、tz と ty が単調に増え、focal は 35 のままことを assert で確かめる形にしてある。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
  },
};
export default notes;
