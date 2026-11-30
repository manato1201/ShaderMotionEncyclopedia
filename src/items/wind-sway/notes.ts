/* 風の揺れ(草の束) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/wind-sway.glsl|.hlsl・houdini/wind-sway/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "on では、明るく色づいた帯(突風)が草むらを斜めに渡り、帯の所の草が深く曲がる。根元は動かず、先ほど大きく曲がる弧になる。off は全部の草がまっすぐのまま同時に傾いて戻り、一枚の板のように見える。",
  caution: "位置はシェーダーの中で決めるので、CPU 側の当たり判定や影の描画には揺れが入らない(このデモは接地の影の丸で代えている)。曲げで横にずらすだけだと先が伸びるので、ずれの 2 乗に比例して少し下げ、長さをおよそ保つ(曲げが小さいときの近似)。",
  tips: [
    "曲げは高さの割合の 2 乗に比例させる。根元が固定され、先ほど大きく曲がる弧になる(Houdini の確かめでは、先と中ほどのずれの比が on で 4、off で 2)",
    "位相は 風の向きに沿った位置 × 波数 − 角速度 × 時間。ここにノイズを足すと、突風の縞が直線でなくなる",
    "突風の回数を整数にすると、ループの頭と尻がつながる(角速度 = 2π × 回数 ÷ ループ秒数)",
    "根元の位置・高さ・向きをインスタンスの番号から決めると、行列を毎フレーム書き換えずに数千本を描ける",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "細い板 1 枚を InstancedMesh で 60 × 60 本描き、ShaderMaterial に GLSL タブのソースをそのまま渡す。位置はシェーダーが gl_InstanceID から決めるので、frustumCulled を切り、インスタンスの行列は使わない。InstancedMesh は S.track に登録して、行列の資源も破棄する。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "デモが実際に使っているソース。uSwayOn = 0 で、全部が同じ位相でまっすぐ傾く(比較の off)。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "dxc で vs_6_0 / ps_6_0 としてコンパイルを確認(警告もエラー扱い)。インスタンスの番号は SV_InstanceID で受け取る。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "草の線を用意する。点に f@y01(根元 0・先 1)・f@hgt(草の高さ)・v@root(根元の位置)を持たせる(確かめでは Detail の Attribute Wrangle で 24 本 × 7 点の折れ線を作った)",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで strength・wave・jitter・gusts・loop・sway_on・wind_dir を出す",
        "@Time で動くので、再生すると揺れる",
      ],
      notes: "hython(Houdini 22.0)で組んで cook し、根元の点が動かないこと、先と中ほどの横のずれの比が on で 4.00・off で 2.00 になること、on では 24 本の先のずれが位置で違い(幅 0.26 m)、off では全部同じになること、6 秒後に同じ形に戻ることを確かめている(houdini/wind-sway/build.py)。",
      verified: true,
    },
  },
};
export default notes;
