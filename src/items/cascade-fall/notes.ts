/* 順に落ちていく — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/cascade-fall.glsl|.hlsl・houdini/cascade-fall/snippet.py をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor:
    "先頭の箱が落ち始めても、隣はまだ止まっている。0.18 秒ずつ遅れて次々と落ちるので、着地の波が左から右へ伝わっていく。比較を切ると全員が同じ瞬間に落ち、連鎖の読みが消えて「ただの落下」になる。",
  caution:
    "遅れが大きすぎると連鎖ではなく別々の落下に見え、小さすぎると一斉と区別がつかない。列全体の広がり(遅れ × (個数 − 1)、ここでは 1.44 秒)が落下時間(0.70 秒)の 1〜2 倍くらいになる範囲で調整する。着地の音や光を付けるなら、開始時刻ではなく着地時刻(開始 + 遅れ + 落下時間)に合わせる。",
  tips: [
    "開始時刻は「基準 + 番号 × 遅れ」の 1 行で決まる。番号の付け方を変えれば、右から・中央から・ランダム順にもできる",
    "落下そのものは加速する ease-in quad。遅れで順序を作り、イージングで重さを作る、と役割を分ける",
    "戻りの遅れ(0.12 秒)を落下より小さくすると、帰りはきびきびしてループの切れ目が目立たない",
    "先頭だけ色を変えると、連鎖の始まりがどこか一目で分かる",
  ],
  methods: {
    three: {
      lang: "ts",
      notes:
        "cascadeAmount(番号, t, on)が落ち具合 0..1 を返し、applyCascade が列の物の y と着地のつぶれを決める。デモは箱を並べて毎フレーム呼んでいるだけ。型検査と数式の確認に加え、verify:render でデモの描画も確認した。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes:
        "頂点シェーダーで、箱の中心の x 座標から遅れを求めて y を持ち上げる例。デモでは使っていないので、検証は最小の舞台(箱の列)で描く。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL 版と同じ計算を HLSL で書いたもの。dxc(vs_6_0 / ps_6_0)でコンパイルを確認した(警告もエラー扱い)。",
      verified: true,
    },
    houdini: {
      lang: "python",
      steps: [
        "箱を入れた Geo ノードを 9 個、間隔 0.62 で横に並べる",
        "各ノードの Translate Y(ty)に、開始時刻 = 0.6 + 番号 × 0.18 秒の落下式を 2 フレームごとにキーとして焼く",
        "戻りは 3.8 + 番号 × 0.12 秒から 0.8 秒かけて持ち上げ、6 秒(145 フレーム目)で全員が上の位置に戻る",
      ],
      notes:
        "snippet.py の setup_cascade が式からキーを焼く。hython(Houdini 22.0)で組んで cook し、build.py の確認を通した。",
      verified: true,
    },
  },
};
export default notes;
