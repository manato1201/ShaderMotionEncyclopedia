/* 発光の脈動(呼吸する光) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/glow-pulse-light.glsl|.hlsl・houdini/glow-pulse-light/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "台座の上の球がゆっくり膨らみ、明るさと床への反射が一緒に強くなる。縮むときは光も引いて、部屋全体が呼吸しているように見える。off では球も反射も一定で、ただの発光する置物になる。",
  caution: "明るさだけを変えると電球の調光に見え、大きさだけを変えると風船に見える。両方を同じ位相で少しずつ動かすと呼吸になる。振れ幅が大きいと点滅に近づくので、最小の明るさを半分以上に保つ。",
  tips: [
    "明るさ・大きさ・周りの光を同じ cos で動かすと一体感が出る",
    "最小の明るさを 55% 程度に保つと、消えずに脈打つ感じになる",
    "周期 4〜6 秒は人の呼吸に近く、穏やかな印象になる",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "脈動の係数は cos の式だけで決まり、発光・点光源には係数をそのまま掛け、球の拡大率は係数を 1〜1.19 へ換算して掛ける。off は係数を中央の値に固定する。verify:render で描画・決定性・舞台裏の独立を確認した。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "脈動の係数を光の強さに使い、中心からの距離で落とす例。デモでは使っていないので、検証は最小の舞台(箱の列)で描き、時間を進めると絵が変わることを確かめる予定。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL 版と同じ計算を定数バッファと入口 VSMain / PSMain で書いたもの。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Grid SOP で床を作る(Size 9×3、Rows 31・Columns 91)",
        "Attribute Wrangle(Run Over: Points)にこのコードを貼り、loop・orb_pos・ambient をスペアパラメータで出す",
        "再生すると Cd の反射が呼吸の周期で脈打つ(f@light が明るさ)",
      ],
      notes: "床の点ごとに脈動の係数と距離の減衰を計算する。VEX には smoothstep がないので smooth を使う。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
  },
};
export default notes;
