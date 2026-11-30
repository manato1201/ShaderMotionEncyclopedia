/* スポットの走査 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/spot-sweep.glsl|.hlsl・houdini/spot-sweep/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "on では舞台がほとんど暗くなり、台座の琥珀色の輪だけが並びを教える。光の円が左端の箱から球・マネキン・結び目・柱へと移り、留まっている間だけその物の形と影がはっきり出る。光が動き出すと、目が自然にその先の台座へ移る。off では 5 つが同時に見えるので、どれから見るかは見る人まかせになる。",
  caution: "周りを暗くしすぎると、照らしていない物の位置が分からず、光が次にどこへ行くか読めない。台座の輪のような小さな手がかりを残す。円錐の縁(penumbra)が硬すぎると舞台照明の色が強く出る。スポットを足したり消したりすると素材が作り直されて一瞬止まるので、使わないときは強さを 0 にしておく。",
  tips: [
    "的は「移る(イージング)→ 留まる」の繰り返しにする。留まる時間が見せる時間になる",
    "移る時間は留まる時間より短く(ここでは 0.45s と 0.8s)。移っている間は暗い所が通り過ぎるだけにする",
    "舞台の照明はキーの色・環境光・逆光をまとめて 1〜3 割まで落とし、スポットとの差を大きくする",
    "往復(0→4→0)で並べると、ループの継ぎ目でも光が飛ばない",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "SpotLight の target を sweepTarget で動かす。デモでは舞台のキーライトを色で 6% に下げ(ラボの「光の強さ」はそのまま効く)、環境光 30%・逆光 25%・映り込み 35% にしている。off はスポットの強さ 0。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "ライトの仕組みを使わず、フラグメントシェーダーで円錐と拡散を計算する例。最小の舞台(箱の列)に合わせて、的は左・中・右・中の 4 か所を 1.1 秒ずつで巡る。デモでは使っていないので、検証はこの舞台で描き、時間を進めると絵が変わることを確かめている。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL 版と同じ計算。dxc で vs_6_0 / ps_6_0 としてコンパイルを確認。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Grid SOP で床を作る(Size 9×3、Rows 31・Columns 91)",
        "Attribute Wrangle(Run Over: Points)にこのコードを貼り、stops(整数)・spacing・step・move・3 成分の spot_pos・inner・outer・ambient をスペアパラメータで出す",
        "再生すると Cd の明るい円が台座の位置を 0 → 4 → 1 の順に移る(f@cone が円錐の中、f@light が明るさ)",
      ],
      notes: "VEX には smoothstep がないので smooth を使う。hython(Houdini 22.0・24fps)で組み、留まっている 8 回とも円錐に入った範囲の中心が台座の位置(x = −3.2・−1.6・0・1.6・3.2 の往復)に来ること、円錐に入る点が床の 2 割未満であること、10 秒で元に戻ることを確かめている(houdini/spot-sweep/build.py)。",
      verified: true,
    },
  },
};
export default notes;
