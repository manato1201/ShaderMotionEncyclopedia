/* 継ぎ目のない質感生成（イメージキルティング） — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/image-quilting-synthesis.glsl|.hlsl・houdini/image-quilting-synthesis/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "同じ石の並びが繰り返し現れるかどうかを見る。on では継ぎ目が石の形に沿って隠れる。",
  caution: "見本に大きな特徴（ひび・汚れ）があると、それが繰り返しの目印になる。",
  tips: ["重なり部分で誤差の小さい経路を継ぎ目にする", "断片ごとに回転・反転を混ぜる"],
  methods: {
    three: {
      lang: "ts",
      notes: "実物の場面を組み、絵は時間 t と比較の on だけで決める。位相は t / 4 の小数部で、ループの頭と尻が一致する。off は「同じ模様の繰り返しが目立つ」、on は「断片を縫い合わせて周期が見えない」。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "板のuv上で石の断片5x3枚を並べ、継ぎ目を誤差の小さい波打つ経路へ寄せる近似。offは同じ模様の繰り返し最小再現。uOn=0が比較のoffで、デモの場面そのものではない。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL版と同じ計算を、定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置き、Orientation を XY Plane、Size を 8 × 4.5、Rows 45・Columns 80 にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "スペアパラメータ time・loop・on を出し、time にキーを打つ",
        "Cd に色、value に効果の強さが書かれる",
      ],
      notes: "グリッドの各点で石の断片5x3枚を並べ、継ぎ目を誤差の小さい波打つ経路へ寄せる近似。offは同じ模様の繰り返しCdとvalueに書く。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
