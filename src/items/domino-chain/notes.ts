/* ドミノの連鎖 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/domino-chain.glsl|.hlsl・houdini/domino-chain/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "珊瑚色の先頭の板がゆっくり傾き始め、加速して次の板に当たると、その瞬間に次の板が動き出す。前の板は次の板の背面にもたれたまま一緒に倒れていくので、弧に沿って傾きの波が走る。最後の板だけが床まで倒れ、手前の板ほど少しずつ立った角度でもたれ合って止まる。off では全部が同時に倒れ始め、すぐに重なって止まる。",
  caution: "当たる前に次の板を動かすと、押していないのに倒れる「念力」に見える。遅れは当たる角(asin((S − T) / H))から決める。間隔 S が高さ H に近いと当たる角が大きくなり、間隔が H を超えると次の板に届かず連鎖が止まる。弧に並べたときの当たり方は直線と同じとみなしている(曲がりがゆるい範囲で使う)。",
  tips: [
    "1 枚の倒れ方は θ = 90°·(τ / D)² の加速だけで十分らしく見える",
    "次の板の角度 φ のとき、前の板の止まる角は φ + asin((S·cosφ − T) / H)。最後の板から前へ順に決めれば t だけで全部が決まる",
    "倒れ始めの遅れ = D·√(当たる角 / 90°)。前の板がちょうど当たる時刻に次が動く",
    "先頭の 1 枚だけ色を変えると、波の始まりと速さが読みやすい",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "dominoAngles が全部の角度を返し、createDominoArc の各板の支点(前の下の辺)を +X まわりに回す。off は sequential = false(遅れ 0)。デモでは 6.6〜7.6 秒で角度に 1 → 0 を掛けて起き上がらせ、ループをつないでいる。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "最小の舞台(箱の列)の柱を 8 枚のドミノに見立て、頂点シェーダーで奥へ倒す例。柱かどうかは頂点の位置で見分け、何枚目かは z から出す。デモでは使っていないので、検証はこの舞台で描き、時間を進めると絵が変わることを確かめている。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "1 枚の板をインスタンス描画し、SV_InstanceID 番目の角度を同じ式で決める形。dxc で vs_6_0 / ps_6_0 としてコンパイルを確認。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Line SOP で +Z 方向に 14 点を並べる(Direction 0, 0, 1・Length 5.46・Points 14)。点が板の支点",
        "Attribute Wrangle(Run Over: Points)にこのコードを貼り、fall・start・height・thick・spacing と sequential(整数)をスペアパラメータで出す",
        "Box(Size 0.4 × 0.8 × 0.1、Center 0, 0.4, −0.05 で前の下の辺を原点に)を Copy to Points の左、ラングルを右の入力につなぐ。p@orient で倒れる",
      ],
      notes: "hython(Houdini 22.0・24fps)で組み、6 秒ぶん 48 回のどの時刻でも前の板が次の板を突き抜けないこと、前の板が当たる角まで倒れる前に次の板が動かないこと、2.0 秒で 5 枚が動いていること、5.5 秒で最後の板が 90°・先頭が 76.2° でもたれて止まること、同時の場合は 0.9 秒で全部が動くことを確かめている(houdini/domino-chain/build.py)。",
      verified: true,
    },
  },
};
export default notes;
