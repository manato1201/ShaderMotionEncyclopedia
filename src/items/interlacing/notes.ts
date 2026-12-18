/* インターレース — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/interlacing.glsl|.hlsl・houdini/interlacing/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor:
    "止まった背景では横縞が見えるだけだが、大きく描いた赤い車の輪郭では偶数行と奇数行で位置がずれて櫛の歯のようなギザギザが出る。フィールドが切り替わるたびに縞の明暗が入れ替わる。",
  caution:
    "走査線を細かくしすぎるとモアレになって縞が見えなくなる。このデモは画面の高さに対して 160 本とし、ポスターでも縞と櫛歯が読める太さにした。コーミングは動く物にだけ出す(全体をずらすと単なる歪みになる)。",
  tips: [
    "行番号の偶奇で明るさを変えるのが基本形",
    "動く物はフィールドごとに位置をずらすとコーミングが出る",
    "フィールドの切り替えは表示用に 30 回/s 程度へ間引くと目で追える",
    "走査線の本数は画面の大きさに合わせて選ぶ",
  ],
  methods: {
    three: {
      lang: "ts",
      notes:
        "ShaderMaterial に GLSL タブのソースをそのまま渡し、uOn と uTime を切り替える。テレビの画面の板に貼り、画面の中の風景と車はシェーダーで描く。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes:
        "デモが実際に使うソース。夕景と走る車を描き、行の偶奇とフィールドで明るさと車の位置をずらす。uOn = 0 ではプログレッシブ表示になる。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL 版と同じ計算を、定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置き、Orientation を XY Plane、Size を 4 × 3、Rows 60・Columns 80 にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで time・loop・effect_on・scan_lines を出し、time にキーを打つ",
        "Cd を発光(エミッション)に回すと、テレビ画面の板としてレンダーできる",
      ],
      notes: "グリッドの各点に Cd(画面の絵に走査線の明暗を掛けた色)と amount(暗くなった行の量)を書く。effect_on を 0 にするとプログレッシブ表示になる。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
