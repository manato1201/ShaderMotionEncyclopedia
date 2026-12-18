/* レイマーチング — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/ray-marching.glsl|.hlsl・houdini/ray-marching/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor:
    "左手前のカメラから立体の表面へ光線が伸び、刻みの球が面に近づくほど小さくなって到達点で光る。右では球と箱と輪と小球が境目なく溶け合った立体が市松の床の上で回り、柔らかい影を落とす。影を切ると形は同じでも平たく見える。刻みの球は距離関数の値だけ進めることの表示で、シェーダー内の歩そのものではない。",
  caution:
    "歩数が足りないと輪郭が欠けたり面に縞が出る。距離関数は「面までの距離以下」であることが約束で、大きく見積もると面を飛び越えて穴が開く。滑らかな合体は距離を少し甘くするので歩数に余裕を持つ。",
  tips: [
    "距離関数の最小値を取るだけで形の合体になり、滑らかな最小値で溶け合う",
    "法線は距離関数の勾配(少しずらして測る差)で求まる",
    "影は光へ向けて同じマーチをもう一度行い、近づき具合で柔らかさを作る",
    "歩数は輪郭の正確さと速度の交換。まず48歩から調整する",
  ],
  methods: {
    three: {
      lang: "ts",
      notes:
        "ShaderMaterial に GLSL タブのソースをそのまま渡し、uTime と uOn(比較の on/off)を切り替える。調整できるのは マーチの歩数(uStepCount)と 影の柔らかさ(uShadowSoft)で、光と霧の uniform はデモの舞台と共有している。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes:
        "デモが実際に使うソース。`//== vertex ==` と `//== fragment ==` の見出しで 2 段に分けて渡す。球・箱・輪の距離関数を滑らかに合体させ、光線を進めて面を求め、勾配の法線と影のマーチで陰影をつける。 uOn = 0 では「影のない平たい形」になる。",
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
        "「スペアパラメータを作る」ボタンで time・loop・on・step_count・shadow_soft を出し、time にキーを打つ",
        "Cd がそのまま絵になる。レンダーでは発光(エミッション)に回すと板の絵として光る",
      ],
      notes: "グリッドの各点に Cd(絵の色)と effect(on/off の色の差の大きさ)を書く。on を 0 にすると「影のない平たい形」になる。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
