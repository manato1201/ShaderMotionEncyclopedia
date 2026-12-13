/* 流れの場の線(ベクトル場を短い線で描く) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/flow-field-lines.glsl|.hlsl・houdini/flow-field-lines/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "on では線分が場所ごとに傾きを変え、うねる流れの山と谷が帯のように読める。off では全部が水平にそろい、同じ速さで流れているだけに見える。明るさの波が流れの向きへ進むのも on の手がかりになる。",
  caution: "線分の向きだけでは速さは分からない。長さや明るさに速さを割り当てないと、速い所と遅い所が同じに見える。線分が多すぎると場の形より密度のむらが目立つので、間隔はそろえる。",
  tips: [
    "場の向きは流れの線 y(x) の微分 dy/dx から作ると、線分が曲線にぴったり沿う",
    "線分そのものを流れに沿って進めると、静止画の向きと動きの向きが一致して読みやすい",
    "端で戻すときは反対側から入れる。寿命のフェードより、流れの連続感が保てる",
    "色は高さや速さなど 1 つの量だけに割り当てる。2 つ混ぜると読めなくなる",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "細い箱を InstancedMesh で 900 本描き、向きは頂点シェーダーが場の接線から決める。位置は番号のハッシュと uTime だけの閉じた式。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "デモが実際に使っているソース。uOn = 0 でうねり bend が 0 になり、平行な線になる(比較の off)。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL と同じ計算を定数バッファと頂点/ピクセルシェーダーで書いたもの。霧は除いている。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Grid(ZX 面・4 × 4・61 × 61)を置く",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで bend・phase を出す(bend 0.35)",
        "v@v が場の向き、f@value が傾き dy/dx、Cd が高さによる色になる",
      ],
      notes: "build.py はノードを組んで cook し、属性と値の範囲を assert で確かめる作りになっている。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
  },
};
export default notes;
