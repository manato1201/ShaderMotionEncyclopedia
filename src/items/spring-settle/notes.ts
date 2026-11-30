/* ばねで止まる(行き過ぎて戻る) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/spring-settle.glsl|.hlsl・houdini/spring-settle/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "上から降りてきた箱が、光の輪(止まる位置)をいったん大きく通り過ぎて台座の近くまで沈み、2〜3 回小さく揺れ戻ってから輪の高さに落ち着く。向きも同じばねで回るので、正面を少し回り過ぎてから戻る。off では同じ所へ減速しながら近づき、輪を越えずにぴたりと止まる。",
  caution: "減衰比 ζ を小さくしすぎると、いつまでも揺れて落ち着かず、UI では操作を待たせる。行き過ぎた先に別の物があると突き抜けて見えるので、行き過ぎの量 exp(−πζ/√(1−ζ²)) を先に計算して空間を空けておく。ばねの式は 0 < ζ < 1 のときのもので、ζ ≥ 1 では行き過ぎない別の式になる。",
  tips: [
    "決めるのは 2 つだけ: 固有振動数 f(揺れの速さ)と減衰比 ζ(揺れの残り方)",
    "解析解なので前のフレームの状態がいらない。シーク・逆再生・コマ送りでも同じ姿になる",
    "位置と回転に同じばねを使うと、動きに一体感が出る。少しだけ遅らせると追いかける感じになる",
    "UI では ζ 0.5〜0.8 ぐらいが落ち着く。物の着地やおもちゃらしさを出すなら 0.2〜0.4",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "デモは settle(t, D, on) で止まる位置への近づき具合を求め、applySettle で高さと Y 回転を決めているだけ。off は同じ時間の枠で outCubic を使う。最後の 0.8 秒はイージングで上へ戻し、ループの頭と尻をそろえている。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "球を InstancedMesh で 5 個描き、gl_InstanceID ごとに ζ を 0.15〜0.75 に変えて同じ式で降ろす例。デモでは使っていないので、検証は最小の舞台でインスタンス描画し、時間を進めると絵が変わることを確かめている。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "SV_InstanceID で ζ を変える。dxc で vs_6_0 / ps_6_0 としてコンパイルを確認。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Line SOP で X 方向に 5 点を並べる",
        "Attribute Wrangle(Run Over: Points)にこのコードを貼り、freq・rest・height・start・damping_min・damping_step をスペアパラメータで出す",
        "Box を Copy to Points の左、ラングルを右の入力につなぐ",
      ],
      notes: "hython(Houdini 22.0)で組み、最初の山の時刻 π/ωd で沈んだ深さが ζ 0.15〜0.75 のすべてで理論値 exp(−πζ/√(1−ζ²))(62.1% / 37.2% / 20.5% / 9.5% / 2.8%)と一致すること、6 秒後には止まる位置に落ち着くこと、箱が 5 個コピーされることを確かめている(houdini/spring-settle/build.py)。",
      verified: true,
    },
  },
};
export default notes;
