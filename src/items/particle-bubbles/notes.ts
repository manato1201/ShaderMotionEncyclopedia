/* 泡の粒子(揺れながら浮かび上がる) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/particle-bubbles.glsl|.hlsl・houdini/particle-bubbles/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "on では泡の中心が透けて縁だけが光り、奥の泡が透けて見える。off では同じ動きでも不透明な球の群れになり、泡らしさが消える。上がるほど泡が大きく揺れる点も浮上の手がかりになる。",
  caution: "半透明の球は描画順で前後が入れ替わって見えることがある。深度書き込みを止めると重なりは自然になるが、他の不透明物との前後は深度テスト任せになる。縁の明るさは背景より少し高く抑える。",
  tips: [
    "縁の明るさは (1 − N·V)² で作る。中心を透かすと中身のなさが伝わる",
    "半径と揺れの振幅を年齢で育てると、圧力で膨らむ泡に見える",
    "揺れは雪より速く細かくする(寿命に 3 周)。水の抵抗の感じが出る",
    "泡の数は少なめにして大きさに差をつける。均一だと発泡スチロールに見える",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "球を InstancedMesh で 260 個描き、半透明にして深度書き込みを止めている。位置と大きさは頂点シェーダーの閉じた式。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "デモが実際に使っているソース。縁の光と透明度はフラグメントで (1 − N·V)² から作り、uOn = 0 で不透明になる。",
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
        "Grid(ZX 面・4 × 4・61 × 61)を置く(点が泡の種になる)",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで phase・wobble を出す(wobble 1)",
        "f@pscale が泡の半径、f@value が揺れ量になる",
      ],
      notes: "build.py はノードを組んで cook し、属性と値の範囲を assert で確かめる作りになっている。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
  },
};
export default notes;
