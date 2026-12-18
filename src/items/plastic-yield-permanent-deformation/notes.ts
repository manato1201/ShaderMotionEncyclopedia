/* 塑性変形(降伏と永久変形) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/plastic-yield-permanent-deformation.glsl|.hlsl・houdini/plastic-yield-permanent-deformation/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "プレスを離した後も先端の下がりが残る点を見る。弾性分だけ戻る量も確認する。",
  caution: "降伏の判定を誤ると、わずかな力でも形が崩れ続ける。",
  tips: ["弾性範囲内では元に戻ることが前提", "金属のへこみや粘土の表現に使われる"],
  methods: {
    three: {
      lang: "ts",
      notes: "降伏点を超えた分の曲がりが除荷後も残る塑性変形を、分割した棒の角度で示す最小実装。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "応力が降伏点を超えた分だけ塑性ひずみが残り、除荷しても元の形へ戻らない塑性変形の芯。弾性分だけが戻る。uvを入力に芯の計算を行い、色と変位へ反映する。uOn=0が比較のoff。",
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
