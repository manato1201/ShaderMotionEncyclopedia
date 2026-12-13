/* フィルムの粒子 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/film-grain.glsl|.hlsl・houdini/film-grain/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "明るさの違う球を並べている。左の暗い球ほど粒が目立ち、右の明るい球では粒が弱くなる(明部でも 0.35 倍は残る)。粒はコマごとに変わるので、止めた絵より動かしたときに質感として効く。",
  caution: "強くしすぎると圧縮で潰れて汚く見える。この実装は横 1920・縦 1080 の格子で粒を作るので、表示解像度が変わると粒の大きさの印象も変わる。画素数で割るか画面の高さ基準で大きさを決めると安定する。",
  tips: [
    "乱数の種はコマ番号で変える。毎フレーム変えると高リフレッシュ画面で速くちらつく",
    "暗部ほど強くする重みを付けると、ハイライトを汚さずに済む",
    "色の粒より明るさの粒のほうがフィルムらしく見える",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "描画先へ描いた絵の板に GLSL を掛ける。uTime に秒を渡し、シェーダー側でコマ番号に直す。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "デモが実際に使っているソース。ハッシュで画素ごとの乱数を作る。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL と同じ計算を、テクスチャ入力のピクセルシェーダーで書いたもの。dxc(vs_6_0 / ps_6_0)でコンパイルを確認した(警告もエラー扱い)。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Sphere を置き、Primitive Type を Polygon Mesh にする(Rows 48・Columns 64)",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで amount・frame を出し、frame を進めると粒が変わる",
      ],
      notes: "hython(Houdini 22.0)で組んで cook し、build.py の確認を通した。build.py は cook して Cd 属性と値の範囲を確かめる形にしてある。",
      verified: true,
    },
  },
};
export default notes;
