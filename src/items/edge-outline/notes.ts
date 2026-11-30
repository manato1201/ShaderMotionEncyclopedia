/* 輪郭線(深度と法線の差) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/edge-outline.glsl|.hlsl・houdini/edge-outline/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "板に映った小さな舞台の、マネキン・柱・箱の外形に黒い線が付く。線は背景との境目だけでなく、腕が胴の前に重なる所(深度の段差)や、箱の角・柱の礎石の角(法線の折れ目)にも出る。球のなめらかな面や床の上には線が出ない。カメラが回り込んでも、線の太さは画面の上で一定に保たれる。",
  caution: "画面の画素で比べるので、線の太さは解像度に左右され、細い線ほどちらつきやすい。床を浅い角度で見ると、隣の画素との深度の差が大きくなって遠くに余計な線が出ることがある(差を距離で割って比で比べ、基準を少し上げると抑えられる)。深度と法線を別に描くため、描画の回数が増える。半透明の物は深度に入らないので線が付かない。",
  tips: [
    "深度は透視の非線形な値なので、カメラからの距離に直してから比べる。差をそのまま使うと、遠くの物ほど線が消える",
    "深度の差と法線の差は別々のしきい値にして、大きい方を線にする。深度だけでは面の折れ目、法線だけでは重なりを取りこぼす",
    "隣を見る距離(画素)を広げると線が太くなる。小さな画面では 1〜1.5 画素が読みやすい",
    "トゥーンの段階陰影と組み合わせると、セル画らしさが強くなる",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "renderOutlineInputs で小さな舞台を 2 回描く(色と深度テクスチャを 1 つの描画先へ、MeshNormalMaterial で法線を別の描画先へ)。その 3 枚を、GLSL タブのソースをそのまま渡した ShaderMaterial の板に貼る。デモでは描画を update の中で行うので、時刻 t だけで絵が決まる。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "デモが実際に使っているソース。深度は uNear・uFar で距離に直し、差を中央の距離で割った比で比べる。uOutlineOn = 0 で線なしの比較用の絵になる。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "dxc で vs_6_0 / ps_6_0 としてコンパイルを確認(警告もエラー扱い)。頂点シェーダーは SV_VertexID だけで画面を覆う三角形を作る。深度は DirectX の 0..1 の値を距離に直す式にしてある。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置き、Orientation を XY Plane、Size を 3.2 × 2、Rows 61・Columns 97 にする(格子の点を画素の代わりにする)",
        "1 つ目の Attribute Wrangle(Run Over: Points)で、手前の球と奥の球を真正面から見たときの深度 depth と法線 nrm を点ごとに出す(build.py の DEPTH_VEX)",
        "2 つ目の Attribute Wrangle(Run Over: Points)にこのコードを貼る。上下左右の隣の点の depth・nrm と比べて edge と Cd を出す",
        "「スペアパラメータを作る」ボタンで cols・depth_threshold・normal_threshold を出し、cols は Grid の Columns と同じにする",
      ],
      notes: "Houdini では画像の代わりに格子の点を画素にして同じ計算をする。hython(Houdini 22.0)で組んで cook し、線になった点(edge > 0.5)がすべて 2 つの球の輪郭の円から 2 画素以内にあること、背景の点と球の内側の点には線が付かないこと、手前の球が奥の球に重なる境目にも線が出ることを確かめている(houdini/edge-outline/build.py)。",
      verified: true,
    },
  },
};
export default notes;
