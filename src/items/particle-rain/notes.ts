/* 雨の粒子(風で斜めに落ちる筋) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/particle-rain.glsl|.hlsl・houdini/particle-rain/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "on では筋が全部同じ角度に傾き、傘の脇を斜めに吹き込む雨に見える。off では真下に落ちる短い筋になり、風のない雨に変わる。筋の長さと傾きが連動している点が速さの手がかりになる。",
  caution: "筋を長くしすぎると線の模様になって雨粒に見えなくなる。太さは画面で 1〜3 画素程度に抑え、長さは落下速度と露光時間の積として決めると破綻しにくい。地面ではねるしぶきは別に足す。",
  tips: [
    "筋の向きは速度ベクトルそのもの。横ずれと落下量の比で傾きが決まる",
    "寿命をループ秒数の約数(ここでは 1.2s)にすると、雨の密度が周期で変わらない",
    "生まれる位置は画面より少し広く散らす。端で粒が切れるのが見えなくなる",
    "明るさは背景より少しだけ高くする。白く光らせると雪と区別がつかなくなる",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "細い箱を InstancedMesh で 1600 本描き、向きと位置は頂点シェーダーが速度ベクトルから決める。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "デモが実際に使っているソース。uOn = 0 で横ずれが 0、筋が 0.08m になる(比較の off)。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL と同じ位置の計算を定数バッファと頂点/ピクセルシェーダーで書いたもの(粒の形の描き方は最小形)。霧は除いている。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Grid(ZX 面・4 × 4・61 × 61)を置く(点が雨粒の種になる)",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで phase・slant を出す(slant 0.55)",
        "v@v が速度、f@value が傾きの横成分になる",
      ],
      notes: "build.py はノードを組んで cook し、属性と値の範囲を assert で確かめる作りになっている。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
  },
};
export default notes;
