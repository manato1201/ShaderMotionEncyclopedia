/* ルーン文字の発光 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/rune-glow.glsl|.hlsl・houdini/rune-glow/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor:
    "刻みの溝は常に暗く見え、その芯だけが青白く光って周囲の石ににじむ。光は左上から右下へ波のように流れ、文字ごとに明るさが移っていく。石碑の光は周囲の岩や地面も照らす。",
  caution:
    "字形をテクスチャで描くと解像度に縛られるが、線分の SDF なら拡大しても溝の太さが保てる。ただし文字数が増えると分岐が増えるので、実制作では字形をアトラスに焼く方が速いことも多い。",
  tips: [
    "刻み(暗い溝)と発光(明るい芯)を別々に作ると、消えたときも文字が読める",
    "にじみは距離の exp 減衰 1 つで足りる。ブルームと合わせると魔法らしくなる",
    "全文字を同じ明るさにせず、位置で位相をずらした波を流すと「力が巡る」感じが出る",
    "発光に合わせてポイントライトを置くと、周囲の物も照らされて一体感が出る",
  ],
  methods: {
    three: {
      lang: "ts",
      notes:
        "石碑の正面の板に GLSL タブのシェーダーを貼り、uTime と uOn を切り替える。発光に合わせたポイントライトと漂う光の粒は舞台側で動かす。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes:
        "デモが実際に使うソース。石の地・ひび・枠の溝・4×5 のルーン(線分 SDF 8 種)・光の波を 1 枚で描く。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes:
        "GLSL 版と同じ計算を定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置き、Orientation を XY Plane、Size を 2.2 × 2.8、Rows 90・Columns 72 にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで time・loop・glow・effect_on を出し、time にキーを打つ",
        "Cd を発光に回すと、グリッド上で石碑と光るルーンが見える",
      ],
      notes:
        "グリッドの各点に石とルーンの色 Cd と発光の強さ rune_glow を書く。effect_on を 0 にすると刻みの溝だけが残る。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
