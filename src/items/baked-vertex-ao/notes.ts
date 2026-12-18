/* 焼き込み頂点AO — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/baked-vertex-ao.glsl|.hlsl・houdini/baked-vertex-ao/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "部屋の隅と接地部に暗さが固定されている点を見る。デモは壁・床の頂点色と接地部のグラデーション板による近似で、遮蔽の事前計算自体は行わない。",
  caution: "動く物や光の変化には追随できず、解像度が低いと暗さがにじむ。",
  tips: ["静止物に絞って焼き込む", "動的AOと重ね過ぎない"],
  methods: {
    three: {
      lang: "ts",
      notes: "隅と接地部の遮蔽を頂点色へ焼き込んだ箱を置き、on/offで頂点色の有無を切り替える最小実装。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "遮蔽を頂点色へ焼き込むAOの芯。隅への近さと接地部の接触影から遮蔽率を作り、実行時はアルベドへ掛けるだけ。時間に依存しない。uvを入力に芯の計算を行い、色と変位へ反映する。uOn=0が比較のoff。",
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
