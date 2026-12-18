/* ラグドール(関節の可動域で止まる) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/ragdoll-joint-limits.glsl|.hlsl・houdini/ragdoll-joint-limits/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "台・段差・マットと全身が収まる構図で、着地後に静止した肘と膝の曲がり方を見る。薄い残像は落下途中の姿勢。onでは自然な向きのまま端で止まり、offでは肘が逆向きに折れて絡まる。膝はどちらも制限の範囲内に収まる。",
  caution: "制限の解法が弱いと高速の衝突で制限を越えてしまう。自己衝突も別途必要になる。",
  tips: ["制限は解剖学的な可動域より少し狭めが自然", "倒れる速度で制限の効き方が変わる"],
  methods: {
    three: {
      lang: "ts",
      notes: "人物を台から落として転がし、関節角度の台本をonでは制限範囲にクランプし、offでは制限を越えた角度をそのまま使う。終わりはフェードして最初へ戻す。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "関節角を可動域[min,max]でクランプして逆向きに折れるのを防ぐラグドールの芯。肘は-140..0度、膝は0..130度。uvを入力に芯の計算を行い、色と変位へ反映する。uOn=0が比較のoff。",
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
