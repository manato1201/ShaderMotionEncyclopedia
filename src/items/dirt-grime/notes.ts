/* 汚れ — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/dirt-grime.glsl|.hlsl・houdini/dirt-grime/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor:
    "汚れは一様ではなく、まだらに濃淡があり、縁や下部に溜まる。上から垂れた筋は重力の向きを教えてくれるので、置かれた場所の時間が読める。汚れた所は光沢が落ち、きれいな所だけが光を返す。",
  caution:
    "ノイズをそのまま乗せると迷彩柄に見える。汚れは「溜まる場所」(下部・縁・凹み)に寄せ、筋は縦に伸ばして方向を持たせること。色を暗くするだけでは汚れにならず、光沢も一緒に落とす必要がある。",
  tips: [
    "まだら・垂れ筋・下部の黒ずみ・錆の 4 層を別々に調整できるようにする",
    "汚れマスクで色と光沢(スペキュラ)の両方を落とす",
    "筋は横方向だけ細かいノイズを縦に引き伸ばして作る",
    "錆は汚れが濃く下部に近い所だけに斑点状に出す",
  ],
  methods: {
    three: {
      lang: "ts",
      notes:
        "ShaderMaterial に GLSL タブのソースをそのまま渡し、uOn(比較の on/off)と uGrime(汚れ量)を切り替える。ドラム缶の側面に貼る。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes:
        "デモが実際に使うソース。uv のノイズでまだら・垂れ筋・下部の黒ずみ・錆を作り、汚れマスクで色と光沢を落とす。uOn = 0 では塗りたての面になる。",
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
        "Geometry の中に Grid を置き、Orientation を XY Plane、Size を 4 × 3、Rows 45・Columns 60 にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで effect_on・grime を出す",
        "Cd をベースカラーに回すと、汚れのマスクの付き方を板の上で確かめられる",
      ],
      notes: "グリッドの各点に Cd(汚れた塗装の色)と amount(汚れマスク)を書く。effect_on を 0 にすると塗りたての色になる。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
