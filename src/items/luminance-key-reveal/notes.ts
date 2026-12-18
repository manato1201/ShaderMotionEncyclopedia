/* 明るい所から現れる出現(輝度キー) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/luminance-key-reveal.glsl|.hlsl・houdini/luminance-key-reveal/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "現れる順番を見る。最初に月、次に灯籠と水面の月の道、そのあと雲と山、最後に松の枝と葦が出る。offでは全部が同じ速さで明るくなるので、順番が生まれない。境目の青い発光が、いまのしきい値の明るさをなぞっている。",
  caution: "輝度が似た領域同士は同時に出るため、意味の区切りとは一致しないことがある。",
  tips: ["順序の向きで印象を選ぶ", "輝度差の小さい絵では効きが弱い"],
  methods: {
    three: {
      lang: "ts",
      notes: "月夜の湖の絵を Canvas で描いてテクスチャにし、輝度のしきい値を下げながら明るい所から順に表示する。境目はノイズで揺らして細く光らせる。",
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
