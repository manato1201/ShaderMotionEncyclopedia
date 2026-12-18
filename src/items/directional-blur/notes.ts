/* 方向ブラー — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/directional-blur.glsl|.hlsl・houdini/directional-blur/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "画面の大半を占める板では、回転台の花瓶と花、果物の鉢が横へ長く尾を引いて流れ、縦の輪郭だけが滲む。水平の縁は比較的残る。左端の実物は止まって見えるので、筋がぼかしの方向で作られていることが分かる。",
  caution: "一直線の平均なので、強い光の周りでは線状の筋が目立つ。実制作では速度バッファで場所ごとに方向と長さを変える。読み点が少ないと筋が段々になる。",
  tips: [
    "方向を動きに合わせるとモーションブラー、ずらすと酔いや夢の表現になる",
    "中心に重みを寄せると、筋の端が柔らかくなる",
    "長さは画面幅に対する割合で決めると解像度が変わっても同じ見え方になる",
    "縦方向にすると落下や雨の速さの表現に使える",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "小さな描画先に別のカメラの絵を描き、その絵に GLSL タブのシェーダーを掛けた板を舞台に置く。画面全体に掛けるなら、同じ素材を全画面の板に当て、描画先の絵を tScene に渡す。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "デモが実際に使うソース。方向ベクトルに沿って 17 点を読み、中心ほど重い三角の重みで平均する。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL 版と同じ計算を、定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。先頭の // @verify 行が入口とプロファイルを示す。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Add を置く(点は作らない。入れ物として使う)",
        "Attribute Wrangle をつなぎ、Run Over を Detail にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで time・loop_seconds・on・length_px・amount を出す",
        "できた 24×14 点に Cd・alpha が付くので、Copy to Points で小さな板を写すと色帯になる",
      ],
      notes: "build.py は Add → Attribute Wrangle(Detail)を組んで cook し、点の数・time 0 と 6 で色が一致すること・on 0 で絵が変わることを確かめる作りになっている。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
