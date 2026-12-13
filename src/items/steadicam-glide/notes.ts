/* ステディカムの滑走(揺れを消して歩く) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/steadicam-glide.glsl|.hlsl・houdini/steadicam-glide/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "on では柱の列が一定の高さのまま横へ流れ、床の輪も上下しない。off に切り替えると、同じ道筋でも画面全体が歩くリズム(1 秒に 1 回)で上下し、被写体の頭の位置が波打つ。",
  caution: "揺れを全部消すと浮遊感が出て、歩いている感じが消える。速さが一定すぎると機械的に見えるので、実際の撮影では被写体の動きに合わせて半径や高さを少し変える。",
  tips: ["高さと半径を固定し、角度だけを時間に比例させると速さが一定になる", "水平線の目安(壁の横線など)があると、揺れが消えたことが読める", "歩行の上下動は 1Hz 前後・数 cm が目安。off との比較で量を決める"],
  methods: {
    three: {
      lang: "ts",
      notes: "角度は 2πt/10 で一定速度に回し、高さ 1.55 と半径 3.6 を固定する。off は高さに ±70mm・1Hz、半径に ±50mm・0.5Hz の正弦波を足す。",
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
        "Camera の tx に式 3.6*sin($T*36)、tz に 3.6*cos($T*36) を入れる(HScript の sin/cos は度。36°/秒で 10 秒に 1 周)",
        "ty は 1.55 に固定し、歩行の上下動を入れない",
        "見る点の Null(0, 1.1, 0)を Look At(lookatpath)に指定する",
      ],
      notes: "build.py はカメラを組み、frame 1・121・241 で Look At の向きと、カメラが動いていることを assert で確かめる形にしてある。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
  },
};
export default notes;
