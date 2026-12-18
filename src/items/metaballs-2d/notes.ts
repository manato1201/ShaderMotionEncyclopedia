/* 2Dメタボール — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/metaballs-2d.glsl|.hlsl・houdini/metaballs-2d/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "色とりどりの雫が漂い、近づくと首が伸びて融合し、離れると細い橋がちぎれる。表面には場の勾配から作った光沢があり、液体らしく光る。",
  caution: "しきい値を下げると全部が一つの塊に融合し、上げると球が小さくちぎれる。場は距離の二乗で割るので、中心の近くで値が跳ね上がる点に注意する(下限を入れる)。",
  tips: [
    "場は r²/(d²+ε) の和。しきい値 1.0 の等高線が表面になる",
    "色は各球の寄与で重み付けして混ぜると、融合した所で色も混ざる",
    "光沢は場の勾配(数値微分)から法線を作って付けると、平らな絵にならない",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "水槽の板に GLSL タブのシェーダーを掛ける。球の位置は時刻の式で決まるので、同じ時刻は同じ絵になる。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "デモが実際に使っているソース。場の和としきい値、勾配からの光沢。uOn = 0 でただの円。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL と同じ計算を全画面三角形で書いた。dxc(Linux 版)で vs_6_0 / ps_6_0 のコンパイルを確認した。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置く(Size 4 × 4・Rows 81・Columns 81)",
        "Attribute Wrangle(Points)を置き、このコードを貼る",
        "「スペアパラメータを作る」ボタンで amount・threshold を出す",
        "effect が場の合計、Cd が物体の色(外は暗い背景)",
      ],
      notes: "格子の点ごとに場の合計を effect に、しきい値を超えた所を Cd に出す。hython 22.0.506 で build.py を実行して確認済み。",
      verified: true,
    },
  },
};
export default notes;
