/* 明るい所から現れる出現(輝度キー) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/luminance-key-reveal.glsl|.hlsl・houdini/luminance-key-reveal/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "代表コマ(出現約57%)では大きな満月が現れ、月と重なった人物の上半身がシルエットとして読める。顔・金の帯・ランタン・月明かりの地面など明部だけが実体として浮かび、月の縁を越えて上げた腕の先や暗部の脚・髪・ドレスは闇に消えている。発光する境界が月の縁と月明かりの縁をなぞる所が輝度しきい値の境界。offでは全体が同じ濃さで薄く現れる。",
  caution: "輝度が似た領域同士は同時に出るため、意味の区切りとは一致しないことがある。",
  tips: ["順序の向きで印象を選ぶ", "輝度差の小さい絵では効きが弱い"],
  methods: {
    three: {
      lang: "ts",
      notes: "満月を背にした人物を板のシェーダーで描き、輝度のしきい値を下げながら明部から順に現す。未出現部を背景の闇へ溶かしごく薄い下絵だけ残すのはデモの表示上の工夫で、しきい値の計算自体はGLSLタブと同じ。境目は発光する。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "絵の輝度をキーにして閾値を下げていくと明るい所から順に現れる輝度キー出現の芯。offは全体が一様に現れる。uvを入力に芯の計算を行い、色と変位へ反映する。uOn=0が比較のoff。",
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
