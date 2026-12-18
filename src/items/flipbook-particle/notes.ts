/* フリップブック粒子 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/flipbook-particle.glsl|.hlsl・houdini/flipbook-particle/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor:
    "焚き火の煙が、細く濃い柱から膨らんで薄れ、形を変えながら消える。コマとコマの間は混ざって滑らか。off では同じ煙の絵が大きさだけ変えて繰り返され、スタンプのように見える。",
  caution:
    "コマ送りだけだとカクつくので、隣のコマを寿命の小数部で混ぜる(フレームブレンド)。回転は粒子ごとに与え、同じコマが揃わないようにする。アトラスのコマの縁ににじみが出る場合は、コマの間に余白を入れる。",
  tips: [
    "寿命 0..1 に (コマ数-1) を掛けて、整数部がコマ、小数部が混ぜ具合",
    "隣のコマを mix すると 16 コマでも滑らかに見える",
    "回転と大きさは粒子ごとの乱数で散らす",
    "色は寿命で変える(根元は火の照り返し、上は灰色)",
  ],
  methods: {
    three: {
      lang: "ts",
      notes:
        "煙は InstancedMesh のビルボード 90 枚。アトラスは Canvas で 16 コマ描き、寿命は頂点シェーダーで進める。炎と火の粉は舞台側。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes:
        "デモが実際に使うソース。寿命からコマと混ぜ具合を作り、隣のコマを mix する。色も寿命で暖色から灰色へ。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes:
        "コマ送りの考え方を定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。絵は手続きの煙で代用する。 dxc(SM6.0、警告エラー扱い)でコンパイル確認済み。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置き、Orientation を XY Plane、Size を 9 × 7、Rows 70・Columns 90 にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで time・loop・effect_on・speed・size を出す",
        "frame_alpha を粒子の不透明度に使うと、コマの育ち方が見える",
      ],
      notes:
        "グリッドを煙の粒子とみなし、寿命からコマのアルファ frame_alpha と色 Cd を書く。hython 22.0.506 で build.py を実行して確認済み。",
      verified: true,
    },
  },
};
export default notes;
