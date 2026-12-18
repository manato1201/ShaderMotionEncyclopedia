/* テキストスクランブル — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/text-scramble.glsl|.hlsl・houdini/text-scramble/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor:
    "看板の文字は記号の羅列から始まり、左の文字から順に正しい文字へ止まっていく。まだ確定していない右側は記号が高速で入れ替わり続ける。最後に全文が読める状態で少し止まる。",
  caution:
    "入れ替えが速すぎるとただのノイズに見え、遅すぎると間延びする。確定は左から順に、確定した文字は完全に止めるのが読み取りの気持ちよさになる。",
  tips: [
    "確定の境界を左から右へ動かすと、読める範囲が広がる快感が出る",
    "記号は等幅の文字種から選ぶと、文字の幅が跳ねずに済む",
    "確定の瞬間に一瞬明るくすると、止まったことが伝わる",
    "全文が確定した後は少し止めて読ませてから消す",
  ],
  methods: {
    three: {
      lang: "ts",
      notes:
        "scrambleState(t, on)が表示文字列・確定した文字数・不透明度を返す。on では記号が入れ替わりながら左から確定し、off では文字がそのまま浮かび上がる。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes:
        "同じ計算を板の上で再現する例(デモ本体は three.ts の関数で実物を動かす)。看板の文字セルが記号の棒の組み合わせとして化け、左から順に確定していく様子を描く。 on = 0 では「ただ浮かび上がる文字」になる。",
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
        "Geometry の中に Grid を置き、Orientation を XY Plane、Size を 8 × 4.5、Rows 90・Columns 160 にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで time・loop・on・scramble_rate・resolve_amt を出し、time にキーを打つ",
        "Cd がそのまま絵になる。レンダーでは発光(エミッション)に回すと板の絵として光る",
      ],
      notes: "グリッドの各点に Cd(絵の色)と effect(on/off の色の差の大きさ)を書く。on を 0 にすると「ただ浮かび上がる文字」になる。",
      verified: true,
    },
  },
};
export default notes;
