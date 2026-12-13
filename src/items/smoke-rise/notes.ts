/* 立ちのぼる煙 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/smoke-rise.glsl|.hlsl・houdini/smoke-rise/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "下では小さく濃い塊が生まれ、上がるにつれて大きく薄くなって消える。塊の縁はノイズで崩れていて、丸い円の集まりには見えない。根元だけが火の色を少し受けている。比較を切ると同じ分布のまま止まるので、動きが年齢の進みだけで作られていることが分かる。",
  caution: "板 1 枚に描くので、横から見ると厚みがない。カメラの向きに合わせて板を回す(ビルボード)か、板を十字に 2 枚置く。透明な板なので深度は書かず、煙の後ろにある物との前後関係は描画順で決まる。塊の数を増やすとフラグメントのループがそのまま重くなる。",
  tips: [
    "seed を塊の数で等分してずらすと、いつ見ても下から上まで塊が並び、ループの頭と尻が一致する",
    "濃さは足し算ではなく 1 - Π(1 - a) で重ねる。塊が重なっても白く飛ばず、透け具合が自然になる",
    "半径の広がりと濃さの薄れを両方年齢に結び付けると、体積が増えて薄まる感じが出る",
    "縁のノイズを年齢で流すと、塊が上がるだけでなく中で渦巻くように見える",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "PlaneGeometry(1.6 × 2.2)に ShaderMaterial を貼り、uTime を進めるだけ。比較の off は uAnimate を 0 にして年齢を固定分布にする。光と霧の uniform はデモの舞台と共有している。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "デモが実際に使うソース。`//== vertex ==` と `//== fragment ==` の見出しで 2 段に分けて渡す。塊 24 個のループはフラグメントの中で回す。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL 版と同じ計算を定数バッファ+頂点/ピクセルシェーダーで書いたもの。先頭の // @verify 行が入口とプロファイルを示す。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Add を置く(点は作らない。入れ物として使う)",
        "Attribute Wrangle をつなぎ、Run Over を Detail にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで time・loop_seconds・animate・density・sway を出す",
        "できた 24 点に pscale・Cd・alpha が付くので、Copy to Points で板や球を写すと煙になる",
      ],
      notes: "build.py は Add → Attribute Wrangle(Detail)を組んで cook し、点の数・pscale と alpha の範囲・time 0 と 8 で位置が一致すること・animate 0 で静止することを確かめる作りになっている。",
      verified: true,
    },
  },
};
export default notes;
