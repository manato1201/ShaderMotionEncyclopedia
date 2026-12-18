/* 地形タイルの繰り返し崩し — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/terrain-tile-breakup.glsl|.hlsl・houdini/terrain-tile-breakup/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor:
    "off ではクローバーの明るい斑点と土の斑点が等間隔に並び、タイルの格子が一目で読める。on ではタイルごとに模様が回って位置がずれ、大きなまだらと雲の影が重なって、どこで繰り返しているか分からなくなる。",
  caution:
    "タイルごとの回転は継ぎ目で模様が切れる。斑点のような閉じた模様なら目立たないが、方向のある模様(流れ・筋)では破綻する。その場合はマクロ変調と重ね貼りだけに留める。回転は 90 度刻みにするとタイルの縁が揃ったままになる。",
  tips: [
    "タイル ID のハッシュで回転(90 度刻み)と UV のずらしを決める",
    "大きなスケールの fbm で明暗を変調すると、遠目での繰り返しが消える",
    "別倍率・別角度の同じ模様を薄く重ねる(dual tiling)と近距離でも崩れる",
    "雲の影のような動く大きなまだらも、繰り返し隠しに効く",
  ],
  methods: {
    three: {
      lang: "ts",
      notes:
        "地面の板に GLSL タブのシェーダーを貼る。uBreakup を 0 から 1 へ動かすと崩しが効いていく様子が見える。木・柵・花は舞台側。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes:
        "デモが実際に使うソース。タイル模様を関数化し、素の配置と、回転+ずらし+重ね貼り+マクロ変調の配置を混ぜる。雲の影も同じシェーダー。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes:
        "GLSL 版と同じ計算を定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。タイル模様も関数として移植してある。 dxc(SM6.0、警告エラー扱い)でコンパイル確認済み。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置き、Orientation を XY Plane、Size を 9 × 7、Rows 70・Columns 90 にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで time・loop・effect_on・breakup・tile_size を出す",
        "Cd を発光に回すと、素の格子と崩した格子の違いが見える",
      ],
      notes:
        "グリッドの各点でタイル模様を評価し、崩し側の色 Cd と、崩しの効き具合 broken を書く。effect_on を 0 にすると素のタイリングになる。hython 22.0.506 で build.py を実行して確認済み。",
      verified: true,
    },
  },
};
export default notes;
