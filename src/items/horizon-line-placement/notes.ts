/* 地平線は目の高さに置く — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/horizon-line-placement.glsl|.hlsl・houdini/horizon-line-placement/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "カメラが人物の目の高さに来たとき、遠くの人物の目線も線に揃うこと。カメラが上がるほど物の頭は線より下へ沈む。",
  caution: "線は画面の真ん中ではなく目の高さに置く。カメラを傾けると地平線は画面の中で上下するので、傾けた構図では線の位置も一緒にずらす必要がある。",
  tips: [
    "人物の目線の高さに線を合わせると、建物や柱の高さが人の背丈と比べられる",
    "線は奥の壁や遠景に置くと、前景の物を邪魔せずに基準になる",
    "カメラの高さを変える演出では、線の移動がそのまま高さの変化として読める",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "視線を水平に保ったままカメラ高さを往復させ、目の高さの線を地平線と重ねて引く。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "地平線(アイレベル)がカメラの目の高さに現れる投影の芯。カメラ高さが変わると人物の頭が線の上下どちらへ出るかで高さが読める。uvを入力に芯の計算を行い、色と変位へ反映する。uOn=0が比較のoff。",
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
