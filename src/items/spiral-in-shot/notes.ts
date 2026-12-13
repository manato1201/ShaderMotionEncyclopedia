/* 螺旋に寄る(スパイラルイン) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/spiral-in-shot.glsl|.hlsl・houdini/spiral-in-shot/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "on では柱の列が背景を横へ流れ、被写体の見える面が変わりながら大きくなる。off では背景の流れがなく、大きさだけが変わる。終わりでは両方ともほぼ同じ大きさになる。",
  caution: "回り込む角度が大きいと、被写体の向きや背景のつながりが分からなくなる。270° はかなり大きい部類で、通常は 90〜180° が扱いやすい。回転の向きを途中で変えない。",
  tips: ["方位・半径・高さを同じ進み具合 u で補間すると、螺旋が一本の曲線になる", "半径の縮み方を smoothstep にすると、終わりで静かに止まる", "背景に等間隔の柱を置くと、回り込みの速さが読める"],
  methods: {
    three: {
      lang: "ts",
      notes: "方位 -140°→130°、半径 6.0→2.5、高さ 3.0→1.35 を同じ u で補間する。off は方位 0°・高さ 1.6 固定で半径だけ変える。",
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
        "Camera の tx・tz に、半径と方位を同じ smoothstep 相当の式(u=clamp($T/4,0,1) として u*u*(3-2*u))で変える式を入れる(HScript の sin/cos は度)",
        "ty に 3-1.65*u*u*(3-2*u) の式を入れて下がりながら寄る",
        "見る点の Null(0, 1.1, 0)を Look At に指定する",
      ],
      notes: "build.py はカメラを組み、frame 1・49・97 で Look At の向きと、カメラが動いていることを assert で確かめる形にしてある。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
  },
};
export default notes;
