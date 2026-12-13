/* ジンバルの回り込みと俯き — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/gimbal-orbit-tilt.glsl|.hlsl・houdini/gimbal-orbit-tilt/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "on では柱の列が滑らかに流れ、上がるにつれて床の見える範囲が広がる。水平線は最後まで水平。off では同じ道筋でも上下の揺れと半径のふらつきが入り、画面が落ち着かない。",
  caution: "滑らかすぎると無機質になる。被写体の動きに合わせて半径を少し変えるなど、人間味のある不均一さを残すとよい。高さを変えるときは俯きの変化が速くなりすぎないようにする。",
  tips: ["方位と高さを同じ進み具合で補間すると、弧と俯きが一つの動きになる", "水平を保つことは、上向きを世界の上方向に固定すること", "半径を一定に保つと、被写体の大きさがほぼ変わらず(高さの分だけ少し小さくなり)回り込みだけが読める"],
  methods: {
    three: {
      lang: "ts",
      notes: "方位 -75°→75°、半径 4.4 固定、高さ 1.2→2.8 を同じ u で補間する。off は高さと半径に小さな正弦波の揺れを足す。",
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
        "Camera の tx・tz に、半径 4.4 で方位を -75° から 75° へ変える式を入れる(HScript の sin/cos は度)",
        "ty に 1.2+1.6*u*u*(3-2*u)(u=clamp($T/5,0,1))の式を入れて上がりながら俯く",
        "見る点の Null(0, 1.1, 0)を Look At に指定し、rz は 0 のまま水平を保つ",
      ],
      notes: "build.py はカメラを組み、frame 1・61・121 で Look At の向きと、カメラが動いていることを assert で確かめる形にしてある。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
  },
};
export default notes;
