/* 歩行の足裏ローリング(踵から爪先へ) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/reverse-foot-roll-pivot.glsl|.hlsl・houdini/reverse-foot-roll-pivot/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "接地中の足裏を見る。onでは踵で着いて足裏全体が付き、最後に爪先で蹴り出す。offでは足が平らなまま滑り、爪先が地面を引きずる。",
  caution: "支点の位置が足の形状と合わないと浮きやめり込みが出る。階層が複雑で調整に慣れが要る。",
  tips: ["支点は踵・足裏・爪先の3段階で切り替える", "地面の流れと足の速度を合わせると滑らない"],
  methods: {
    three: {
      lang: "ts",
      notes: "トレッドミルのベルトを流しながら歩行させ、接地期の足のピボットを踵から爪先へ移す。offでは足首中心の回転だけにして滑りを見せる。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "トレッドミル上の足で支点移動とベルト搬送を計算する。off は足首回転のみで爪先が滑る。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL版と同じ計算を定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。dxcでコンパイル確認済み。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置き、Orientation を XY Plane、Size を 8 × 4.5、Rows 45・Columns 80 にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "スペアパラメータ time・loop・on・belt_speed を出し、time にキーを打つ (on は 1 が技法側、0 が比較側)",
        "@P が技法の位置へ移り Cd・value・pscale が書かれる。Copy to Points で球を置くと形が見える",
      ],
      notes: "グリッドの各点をGLSL版と同じ計算で技法の位置へ移し、Cd・value・pscale を書く。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
