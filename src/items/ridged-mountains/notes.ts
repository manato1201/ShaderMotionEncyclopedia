/* 稜線の山脈(リジッドノイズ) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/ridged-mountains.glsl|.hlsl・houdini/ridged-mountains/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "比較の off では丸い丘が並ぶだけだが、on では尾根が線として立って、谷と稜線の区別がはっきりする。高い所ほど白く、斜面の向きで陰影が付くので、地形の起伏が読み取りやすい。",
  caution: "頂点で押し上げるので、板の分割が粗いと尾根が潰れて見える。このデモは 220×160 分割にしている。分割を増やすほど重くなるので、見える範囲と相談する。",
  tips: [
    "折り返した値を二乗すると尾根がさらに尖り、谷が広くなる",
    "法線は高さの差分から作る。押し上げただけでは陰影が付かず、平らに見える",
    "層ごとに周波数を約 2 倍(2.03 倍)・振幅を半分にする。細かい尾根が大きな尾根の上に乗る",
    "色は高さで分ける。低い所は暗く、高い所は雪のように白くすると標高が読める",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "ShaderMaterial に GLSL タブのソースをそのまま渡す。頂点シェーダーで板を押し上げ、法線も差分から作る。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "デモが実際に使っているソース。uTime で模様がゆっくり流れるので、時間を進めると絵が変わる。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL 版の芯の計算を HLSL で書いた(霧は省略)。dxc(vs_6_0 / ps_6_0)でコンパイルを確認した(警告もエラー扱い)。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置き、細かく分割する",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで height・scale・ridged を出す",
        "h 属性が高さ、Cd が標高の色になる。P.y にも高さが入る",
      ],
      notes: "hython(Houdini 22.0)で組んで cook し、build.py の確認を通した。build.py は組んで cook し、h と Cd の属性ができることを確かめる形にしてある。",
      verified: true,
    },
  },
};
export default notes;
