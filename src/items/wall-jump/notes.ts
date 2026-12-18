/* 壁ジャンプ — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/wall-jump.glsl|.hlsl・houdini/wall-jump/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor:
    "体が左壁に触れて蹴り、弧を描いて右壁へ渡る。接触のたびに向きが反転し、壁側の脚が伸びて反対の脚が畳まれる。登って降りる一連が、壁なしでは届かない高さへの移動として読める。",
  caution:
    "壁に触れる前に向きを変えると、蹴る前に回って見える。接触の瞬間は短く止めるか脚を伸ばして、蹴りの力を読ませる。壁の間隔が広すぎると跳躍が届かず、狭すぎると忙しくなる。",
  tips: [
    "横位置は cos、跳躍の弧は放物線で作ると接触時刻がそろう",
    "向きの反転は接触の瞬間に合わせ、空中では進行方向を向く",
    "壁側の脚を伸ばし反対を畳むと蹴りの力が伝わる",
    "高さの包絡を sin にすると登って降りるループになる",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "デモは three.ts のポーズ関数で時刻から姿勢・カメラを求め、舞台の小道具へ反映するだけ。絵は時間と比較の on/off だけで決まる。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "人物そのものではなく、同じ時間の式で箱を動かす簡略版。デモでは使っていない。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL 版と同じ計算を、定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置き、Orientation を XY Plane、Size を 8 × 4.5、Rows 45・Columns 80 にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで time・loop・amount・on を出し、time にキーを打つ",
        "Cd が色、effect が効果の強さ。on を 0 にすると比較の off の状態になる",
      ],
      notes: "グリッドの各点に Cd(色)と effect(効果の強さ)を書き、必要な項目では @P も動かす。時間の係数は整数周期なので loop 秒で頭と尻が一致する。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
