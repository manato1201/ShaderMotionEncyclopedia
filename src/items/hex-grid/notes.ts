/* 六角格子 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/hex-grid.glsl|.hlsl・houdini/hex-grid/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "四角の格子では境目が縦横だけなのに対し、六角格子では斜めの縁が加わり、1 つのセルの周りに 6 つの隣が並ぶ。セルごとに色味が違い、光の波は縁の色を変えずにセルの内側を連続的に明るくしながら中心から広がる。",
  caution: "六角座標への変換は縦横比を間違えるとセルが潰れる。表示面の縦横比に合わせて座標を伸ばしてから変換する。",
  tips: [
    "2 つのずれた格子のうち中心に近い方を選ぶのが、六角セルへの写し方の定石",
    "縁は中心からの距離の smoothstep で出すと、解像度が変わっても幅が安定する",
    "セルの識別子は中心座標から作ると、セルごとの色分けや点滅に使える",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "板に GLSL タブのソースをそのまま貼る。uPhase で光の波を進め、ループで戻る。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "デモが実際に使っているソース。2 格子比較で六角セルへ写し、距離で縁を出す。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL 版と同じ六角座標への変換。dxc(vs_6_0 / ps_6_0)でコンパイルを確認した(警告もエラー扱い)。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置き、Orientation を XY Plane、大きさを 3.2×2.0 にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "スペアパラメータ scale・phase を出す",
      ],
      notes: "点の XY 座標から六角セルと縁を計算し Cd に入れる。hython(Houdini 22.0)で組んで cook し、build.py の確認を通した。",
      verified: true,
    },
  },
};
export default notes;
