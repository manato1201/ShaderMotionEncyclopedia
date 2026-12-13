/* 一人称視点(POV) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/pov-shot.glsl|.hlsl・houdini/pov-shot/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "on では柱が横を流れ過ぎ、画面の下端に自分の手が見える。off の三人称では同じ道を歩く人物の全身が見え、進む感覚の代わりに位置関係が分かる。",
  caution: "見る点を進行方向ちょうどに置くと、画面の中心が止まって速度感が消える。少し先・少し内側を見ると、曲がっていく感じが出る。揺れを足す場合は酔いに注意する。",
  tips: ["カメラの位置は目の高さ 1.62、見る点は進行方向の少し先に置く", "手や道具を画面の下端に入れると、自分の体があることが伝わる", "三人称との切り替えは、カメラを後ろへ引くだけで作れる"],
  methods: {
    three: {
      lang: "ts",
      notes: "半径 3.4 の円を 10 秒で 1 周する。on は目の高さ 1.62 から 0.55 rad 先の点を見て、off は後ろ 2.6・高さ 2.3 から人物を見る。",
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
        "Camera の tx・tz に半径 3.4 の円の式を入れ、ty は目の高さ 1.62 に固定する",
        "見る点の Null にも同じ円の式を、角度を 31.5°(0.55 rad)進めて入れる",
        "Null を Look At に指定すると、進行方向の少し先を見続ける",
      ],
      notes: "build.py はカメラを組み、frame 1・121・241 で Look At の向きと、カメラが動いていることを assert で確かめる形にしてある。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
  },
};
export default notes;
