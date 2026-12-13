/* 魚眼レンズ(180° 近い視野と丸い歪み) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/fisheye-lens.glsl|.hlsl・houdini/fisheye-lens/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "on では左右の柱が画面の端で強く引き伸ばされ、空間の広さが誇張される。off の標準レンズでは直線が直線のままで、奥行きが素直に読める。直線の曲がりは GLSL 版の歪み係数 0.20 で確かめられる。",
  caution: "魚眼の歪みは直線の多い建物では目立ちすぎ、人物の顔が端に来ると大きく崩れる。中心に主役を置き、端は背景として使うのが基本。",
  tips: ["主役は中心に置く。端ほど歪みと引き伸ばしが強い", "歪みは半径の二乗に比例させる(r²)と、中心が自然に保たれる", "画角を広げるだけの広角とは違い、直線が曲がるのが魚眼の特徴"],
  methods: {
    three: {
      lang: "ts",
      notes: "デモは FOV 70°→112°・前後 z 2.6→1.55 の直線投影で近似する(ビューアのカメラは直線投影のため、直線の曲がりは出ない)。丸い歪みは GLSL/HLSL 版で半径二乗の圧縮として実装する。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "カメラの位置・見る点・画角を頂点シェーダーの中で時間から求め、ビュー行列と射影行列を組み立てる例。デモでは使っていないので、検証は最小の舞台(箱の列)で描き、時間を進めると絵が変わることを確かめている。歪みは NDC の半径の二乗に 0.20*u を掛けた中心への圧縮で、u=1 のときに最大になる。頂点だけを動かすので、直線が曲がって見えるには面の細分化が要る。係数は半径方向の写像が折り返さない範囲(0.20)に抑えてある。",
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
        "Camera の tz に 2.6 → 1.55 のキーを打ち、同時に focal に 18 → 9 のキーを打つ(補間は ease())",
        "見る点の Null(0, 1.15, -0.4)を Look At に指定する",
        "直線の曲がり(魚眼の歪み)はこの build では作らないので、必要ならレンダリング後の歪みとして別に掛ける",
      ],
      notes: "build.py はカメラを組み、tz が 2.6 から 1.55 へ寄り、focal が 18 から 9 へ短くなることを assert で確かめる形にしてある。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
  },
};
export default notes;
