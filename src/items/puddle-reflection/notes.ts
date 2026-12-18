/* 水たまりの反射 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/puddle-reflection.glsl|.hlsl・houdini/puddle-reflection/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor:
    "水たまりの中だけ、ピンク・青緑・橙の看板が手前へ縦に伸びて映り、雨の波紋の輪が広がるたびに筋が揺れる。乾いた部分は粒の見える暗いアスファルトのままで、境界の濡れた縁がうっすら明るい。",
  caution:
    "映り込みを本物の反射(平面反射や SSR)で作ると重いので、ここでは光源の位置が決まっている前提で縦筋を描いている。看板を動かす場合は筋の x も一緒に動かすこと。しきい値を下げすぎると路面全体が水面になってしまう。",
  tips: [
    "水たまりの形は fbm のしきい値 1 つで決める。wet を上げるとしきい値が下がって広がる",
    "映り込みは光源ごとに「奥から手前へ伸びる縦筋」。手前ほど太く薄くすると遠近が出る",
    "波紋は格子ごとに輪を 1 つ広げて消す。筋の揺れと合わせると水面らしくなる",
    "乾いた部分との明るさの差を大きくしすぎない。濡れた縁を少し明るくすると境界が読める",
  ],
  methods: {
    three: {
      lang: "ts",
      notes:
        "路面の板に GLSL タブのシェーダーを貼り、uTime と uOn(比較)を切り替える。看板・窓明かり・傘の人影・雨粒の線分は舞台側で、映り込みの筋の x は看板の位置と一致させてある。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes:
        "デモが実際に使うソース。アスファルトの粒と目地、fbm のしきい値による水たまり、ネオン 3 色の縦筋、雨の波紋の輪を 1 枚の板で描く。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes:
        "GLSL 版と同じ計算を定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。カメラ位置を渡してフレネル風の空の映り込みを出す。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置き、Orientation を XY Plane、Size を 9 × 7、Rows 60・Columns 100 にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで time・loop・wet・ripple・effect_on を出し、time にキーを打つ",
        "Cd を発光に回すと、グリッド上で路面と水たまりの映り込みが見える",
      ],
      notes:
        "グリッドの各点に路面の色 Cd と水たまりのマスク puddle を書く。effect_on を 0 にすると乾いたアスファルトだけになる。",
      verified: true,
    },
  },
};
export default notes;
