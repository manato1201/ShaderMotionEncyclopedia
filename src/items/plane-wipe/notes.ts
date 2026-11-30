/* 平面で切るワイプ — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/plane-wipe.glsl|.hlsl・houdini/plane-wipe/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "薄い橙の板が切る平面の位置。柱は左の 1 本から順に、しかも 1 本の中でも根元から斜めに現れていく。切り口の縁だけが細く光り、切り口から柱の内側(裏面)が暗く見える。off では 5 本が同時にうっすら現れるだけで、順番がない。足元の影は、その柱の根元が平面の手前に来てから出る。",
  caution: "discard を使う画素は深度の早期テストが効きにくく、大きな物では重くなる。影の描画は切り口を知らないので、そのままだと消えている部分の影が残る(このデモは柱の影を切り、接地の影を進み具合で出している)。厚みのない板は切り口が線になるだけなので、閉じた形に使う。",
  tips: [
    "平面の位置 d は、形を囲む箱の 8 隅を法線へ投影した最小〜最大の間で動かす。こうすると 0 で全部なし、1 で全部ありに必ずなる",
    "帯の幅のぶん外側から始めて外側で終えると、最初と最後に帯だけが残らない",
    "平面を少し傾けると、横に並んだ物が順に、しかも根元から現れる。傾けないと各柱が縦に一度に現れる",
    "色の違う素材でも、平面の uniform を共有すれば 1 回の更新で全部が同じ平面で切れる",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "ShaderMaterial に GLSL タブのソースをそのまま渡す。平面の uniform(createWipePlane)を柱の灰と台座の黒の 2 枚の素材で共有し、進み具合から wipeOffset で平面の位置を出している。光と霧の uniform はデモの舞台と共有している。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "デモが実際に使っているソース。uFade = 1 で平面を使わず透明度で出す比較用の絵になる。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "dxc で vs_6_0 / ps_6_0 としてコンパイルを確認(警告もエラー扱い)。clip(−dist) で平面の先を捨てる。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Tube を 5 つ置き、Primitive Type を Polygon、End Caps をオン、Radius 0.2・Height 2.4・Rows 24・Columns 24 にして、Center の X を −2〜2 に 1 ずつずらす(Y は 1.2)",
        "Merge で 5 本をまとめる",
        "Attribute Wrangle をつなぎ、Run Over を Primitives にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで tilt・yaw・progress・edge_width を出し、progress にキーを打つ",
      ],
      notes: "hython(Houdini 22.0)で組んで cook し、progress 0 / 0.5 / 1 で面が 0 / 一部 / 全部になること、progress 0.5 では左の柱ほど多く面が残る(平面が左から順に横切る)こと、切り口の面に edge と発光の Cd が付くことを確かめている(houdini/plane-wipe/build.py)。平面の範囲は getbbox_min / getbbox_max で形全体の箱から求めている。",
      verified: true,
    },
  },
};
export default notes;
