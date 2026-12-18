/* 動きを減らす代替表現 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/reduced-motion-equivalence.glsl|.hlsl・houdini/reduced-motion-equivalence/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "左の画面ではカードが軌跡を引いて大きく滑り込み、右の画面では同じ順序のカードがその場でフェードして現れる。移動なしでも変化の順序と対応が分かるか、代替でも主役の区別が保たれるかを見る。",
  caution: "単にアニメーションを切ると、対応関係の手がかりまで消える場合がある。設定の尊重は任意の装飾でなく前提として扱う。",
  tips: ["消すのではなく置き換える", "順序と対応の手がかりは残す"],
  methods: {
    three: {
      lang: "ts",
      notes: "GLSLの芯(フェード代替と滑り込みの比較)を読み込むShaderMaterial生成。uOn=0で大きく滑り込む。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "移動を抑えても出現と順序が伝わる代替表現の芯。onはその場のフェード、offは大きく滑り込んで弾む(prefers-reduced-motionの考え方)。uvを入力に芯の計算を行い、色と変位へ反映する。uOn=0が比較のoff。",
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
