/* 割り込み可能で可逆な遷移 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/interruptible-reversible-transition.glsl|.hlsl・houdini/interruptible-reversible-transition/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "反転の瞬間に位置が跳ばない条件を思い浮かべて見る。速度が急に反転して不自然にならないかも確認する。",
  caution: "確定処理を伴う遷移では、見た目だけ戻しても内部状態が戻らない場合がある。可逆にできない操作は事前に示す必要がある。",
  tips: ["遷移は現在値から再開できる形で持つ", "取り消せない操作は遷移と分けて示す"],
  methods: {
    three: {
      lang: "ts",
      notes: "曲線の粒を時間 t と比較の on だけで決める。位相は t / 8 の小数部で、係数は整数周期(4)なのでループの頭と尻が一致する。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "点の格子の計算を位相で進める。freq 6・cycles 4・amp 0.33 がデモとそろう。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL 版と同じ計算を、定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。dxc(Linux版 v1.10)でコンパイル確認済み。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置き、Orientation を XY Plane、Size を 8 × 4.5、Rows 45・Columns 80 にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "スペアパラメータ time・loop・on・freq・cycles・amp を出し、time にキーを打つ",
        "Cd と value が書かれるので、レンダーでは Cd を発光に回すと模様が光る",
      ],
      notes: "グリッドの各点に点の格子の値 value と色 Cd を書く。on を 0 にすると地の色だけになる。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
