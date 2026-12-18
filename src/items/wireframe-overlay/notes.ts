/* ワイヤーフレーム表示 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/wireframe-overlay.glsl|.hlsl・houdini/wireframe-overlay/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "結び目の曲面の上に、三角形の辺が細い線で重なり、分割は均一(120×20)で、曲面の伸び方で三角形の形が変わることが分かる。線は拡大しても太さが変わらない。",
  caution: "重心座標は頂点ごとに用意する必要がある(インデックスなしの三角形ごとに割り当てる)。線幅は画面の画素で決める fwidth を使わないと、遠くで線が消えたり太くなったりする。",
  tips: [
    "重心座標の最小成分が 0 に近い所が辺。fwidth で割ると線幅が画素単位で一定になる",
    "陰影の上に重ねると形と分割の両方が読める。線だけにすると奥行きが分かりにくい",
    "四角形の分割を見せたい場合は、対角線を薄くするなどの工夫が要る",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "結び目の形状をインデックスなしに展開して重心座標の属性を付け、GLSL タブのシェーダーで辺を描く。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "デモが実際に使っているソース。重心座標と fwidth で一定幅の線を引く。uOn = 0 で陰影だけ。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL と同じ計算を、重心座標を頂点属性で受ける形で書いた。dxc(Linux 版)で vs_6_0 / ps_6_0 のコンパイルを確認した。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置く(Size 4 × 4・Rows 81・Columns 81)",
        "Attribute Wrangle(Points)を置き、このコードを貼る",
        "「スペアパラメータを作る」ボタンで amount・density を出す",
        "effect が辺の近さ、Cd が線を重ねた色",
      ],
      notes: "格子の点ごとに、三角形の辺までの近さの目安を effect に出す。hython 22.0.506 で build.py を実行して確認済み。",
      verified: true,
    },
  },
};
export default notes;
