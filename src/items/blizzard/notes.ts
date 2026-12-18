/* 吹雪 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/blizzard.glsl|.hlsl・houdini/blizzard/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor:
    "雪が真下ではなく斜めに走り、松や小屋の輪郭が白い霞に溶けていく。手前を横切る雪の筋が速いほど、風の強さが体感できる。",
  caution:
    "雪片を全部同じ速さにすると雨に見える。奥行きで速さと大きさを分け、遠景は霞で消す。白を上げすぎると画面全体が白飛びするので、影の青みを残す。",
  tips: [
    "風の向きを雪片・霞・木の揺れでそろえると、風が一方向に吹いていると分かる",
    "手前は速い筋、奥は霞という2層で奥行きが出る",
    "時間係数は整数周期にして6秒で継ぎ目なく戻す",
    "人物を少し前傾させると寒さと風圧が伝わる",
  ],
  methods: {
    three: {
      lang: "ts",
      notes:
        "ShaderMaterial に GLSL タブのソースをそのまま渡し、uTime と uOn(比較の on/off)を切り替える。光と霧の uniform はデモの舞台と共有している。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes:
        "デモが実際に使うソース。`//== vertex ==` と `//== fragment ==` の見出しで 2 段に分けて渡す。uOn=0 が比較の off。",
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
        "「スペアパラメータを作る」ボタンで time・loop・on・intensity を出し、time にキーを打つ",
        "Cd と fx(効果の強さ)が書かれる。レンダーでは Cd を色・発光に回す",
      ],
      notes: "グリッドの各点に Cd(見た目の色)と fx(効果の強さ)を書く。on を 0 にすると比較の off の状態になる。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
