/* Voxel化(ボクセル化) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/voxelization-mesh.glsl|.hlsl・houdini/voxelization-mesh/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "壺・果物・本の静物が、色を保ったまま小さな立方体の集まりになる。壺の曲面は階段状に刻まれ、果物の丸みも格子の粗さで表される。",
  caution: "格子を細かくすると立方体の数が三乗で増える。表面のセルだけを描く・同じ色をまとめるなどの工夫が要る。薄い部分は格子より細いと消えてしまう。",
  tips: [
    "形の内側判定(符号付き距離や包含判定)を格子の中心で評価し、入ったセルだけ立方体を置く",
    "立方体はインスタンシングでまとめて描くと、数千個でも軽い",
    "色は元の形の部位や高さから引くと、置き換えても何の形か読める",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "静物の形(壺の輪郭・果物の球・本の箱)の内側判定を格子で評価し、入ったセルに立方体をインスタンシングで置く。off では元の滑らかな静物。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "頂点位置を格子の中心へ吸着させる簡略版。デモ本体の立方体は TypeScript 側の内側判定で置く。uOn = 0 で吸着なし。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL と同じ格子吸着を頂点シェーダーで書いた。dxc(Linux 版)で vs_6_0 / ps_6_0 のコンパイルを確認した。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置く(Size 4 × 4・Rows 81・Columns 81)",
        "Attribute Wrangle(Points)を置き、このコードを貼る",
        "「スペアパラメータを作る」ボタンで amount・cell を出す",
        "effect が内側判定(1/0)、Cd が高さで色分けした色。本来は Volume の SDF から作る",
      ],
      notes: "格子の点ごとに、壺の輪郭の内側かどうかを effect に出す。hython 22.0.506 で build.py を実行して確認済み。",
      verified: true,
    },
  },
};
export default notes;
