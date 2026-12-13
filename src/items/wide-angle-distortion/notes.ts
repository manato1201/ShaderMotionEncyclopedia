/* 広角の歪み(端が伸び、奥が遠ざかる) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/wide-angle-distortion.glsl|.hlsl・houdini/wide-angle-distortion/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "on では左右手前の柱が画面の端で太く伸び、奥の壁が遠ざかって空間の奥行きが誇張される。off の標準レンズでは近い柱と奥の柱の太さの差が小さく、奥行きが穏やかに見える。",
  caution: "人物の顔を端に置くと横に伸びて崩れる。広角では主役を中央に置き、端には柱や壁など伸びても気にならない物を置く。",
  tips: ["近づくほど手前と奥の大きさの差が開く。画角と距離を一緒に変える", "端の伸びは直線投影の性質で、魚眼の曲がりとは別物", "水平線を中央に置くと、上下の歪みが目立ちにくい"],
  methods: {
    three: {
      lang: "ts",
      notes: "on は FOV 55°→96° と前後 z 3.4→1.9 を同時に変える。off は FOV 40°・z 5.2→4.4 で被写体の大きさを近づける。",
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
        "Camera の tz に 3.4 → 1.9 のキーを打ち、同時に focal に 24 → 14 のキーを打つ(補間は ease())",
        "見る点の Null(0, 1.15, -0.4)を Look At に指定する",
      ],
      notes: "build.py はカメラを組み、tz が 3.4 から 1.9 へ寄り、focal が 24 から 14 へ短くなることを assert で確かめる形にしてある。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
  },
};
export default notes;
