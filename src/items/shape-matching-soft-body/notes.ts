/* 潰れて戻るソフトボディ(形状マッチング) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/shape-matching-soft-body.glsl|.hlsl・houdini/shape-matching-soft-body/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "プレスで潰れたゼリーと、元の立方体の半透明ゴーストの差を見る。プレスが上がったあと、ぷるぷる揺れながらゴーストの形へ戻る様子。潰れた分だけ横へ膨らむ近似も見る。デモは形状マッチングの当てはめ計算自体は行わず、減衰振動で復元を表す。",
  caution: "大きな変形では当てはめが不安定になることがある。",
  tips: ["粒子群を分けて局所的に当てはめる", "回転の抽出が要になる"],
  methods: {
    three: {
      lang: "ts",
      notes: "潰れ量に応じて頂点を膨らませ、復元は減衰振動の解析解で元の高さへ引き戻す。off は復元が弱い。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "変形から最適な剛体回転(極分解)を求め、元の形をその回転で置いた目標位置へ引き戻す形状マッチングの芯。uvを入力に芯の計算を行い、色と変位へ反映する。uOn=0が比較のoff。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL版と同じ芯の計算を、定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。dxcでコンパイル確認済み。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置き、Orientation を XY Plane、Size を 4 × 2.25、Rows 45・Columns 80 にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "スペアパラメータ time・loop・on・amount を出し、time にキーを打つ",
        "Cd が色、value が芯の量になる。on を 0 にすると比較の off になる",
      ],
      notes: "グリッドの各点をuvとして同じ芯の計算を評価し、Cdに色、valueに芯の量、変位を点位置へ書く。on=0が比較のoff。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
