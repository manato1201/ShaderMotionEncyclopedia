/* 層の視差(横移動) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/parallax-layers.glsl|.hlsl・houdini/parallax-layers/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "手前の柱は画面を一気に横切り、門の下のマネキンはゆっくり、奥の柱の列と遠景の板はほとんど止まって見える。off にすると 4 層が同じ速さで流れ、立体の舞台なのに書き割りの 1 枚絵のように平たくなる。舞台裏では、カメラが向きを変えずに横へ行って戻るだけだと分かる。",
  caution: "カメラを回して(パンして)しまうと、距離に関係なく全部が同じ角度だけ流れるので視差は出ない。動かすのは位置(トラック)。手前の層を近づけすぎると、速く流れすぎて目が追えずちらつく。2D の重ね絵で層を増やすときは、層の距離を等間隔ではなく倍々に離すと速さの差がはっきりする。",
  tips: [
    "画面の速さは「カメラの速さ / 距離」。基準の層の距離 dRef に対して倍率は dRef / d になる",
    "2D の重ね絵では、スクロール量に層ごとの倍率 dRef / d を掛けて動かす(遠景ほど小さく)",
    "手前に画面をはみ出す大きな物を 1 つ置くと、速さの差がいちばん強く読める",
    "遠い層は霧や明るさで沈めておくと、ゆっくりした動きと合わさって奥行きが増す(空気遠近の項目)",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "デモは truckX でカメラの横位置を決め、applyTruck でカメラと見る点を同じだけ動かしているだけ。層は動かさない。比較の off だけ、各層を sameSpeedOffset でカメラと一緒に動かして視差を消している。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "向きを変えないカメラなので、ビュー行列は「目の位置を引くだけ」になる。uFlatten で比較の off と同じずらし方を頂点に足せる。デモでは使っていないので、検証は最小の舞台(箱の列)で描き、時間を進めると絵が変わることを確かめている。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL 版と同じ計算を HLSL で書いたもの。dxc で vs_6_0 / ps_6_0 としてコンパイルを確認。",
      verified: true,
    },
    houdini: {
      lang: "python",
      steps: [
        "Camera を作り、Translate X(tx)に式 `2.2 * cos(360 * $T / 8)` を入れる(HScript の cos は度)",
        "Translate Y(ty)と Translate Z(tz)は固定(1.5 と 7)。回転はさせない",
        "層の物を距離 2.8 / 7 / 13 / 27 に置く。動かすのはカメラだけ",
        "確かめるときは Attribute Wrangle で `toNDC(カメラのパス, @P)` を出し、2 つの時刻の差を比べる",
      ],
      notes: "hython(Houdini 22.0・24fps)で組み、tx が 2.2 → −2.2 → 2.2 と 8 秒で戻ること、4 層の点の画面の動き(toNDC の X の差)の比が dRef/d(2.50 / 1.00 / 0.54 / 0.26)に一致することを確かめている(houdini/parallax-layers/build.py)。",
      verified: true,
    },
  },
};
export default notes;
