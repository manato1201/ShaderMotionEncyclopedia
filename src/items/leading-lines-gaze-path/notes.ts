/* 誘導線で視線を主役へ運ぶ構図 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/leading-lines-gaze-path.glsl|.hlsl・houdini/leading-lines-gaze-path/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "手すりと床板の線を目で辿った先に扉と人影があるかを見る。offでは線が消えて向きもばらつき、主役が背景に埋もれる。",
  caution: "線が主役を通り過ぎると視線も画面外へ抜ける。強い線は主役より目立つことがある。",
  tips: ["線の先に主役を置く", "不要な線を弱める"],
  methods: {
    three: {
      lang: "ts",
      notes: "桟橋の手すり・床板・柱列が奥の扉へ集まる実景。offでは誘導線を消して床板の向きをばらつかせる。カメラは前進して戻る。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "手すりや柱列の線を消失点へ集め、視線を主役へ運ぶ誘導線の芯。点と直線の距離で線の光を描く。offは線の向きがばらばら。uvを入力に芯の計算を行い、色と変位へ反映する。uOn=0が比較のoff。",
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
