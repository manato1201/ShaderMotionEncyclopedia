/* 回避ローリング — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/dodge-roll.glsl|.hlsl・houdini/dodge-roll/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "光る弾が頭上を飛ぶのと同時に身を丸めて転がり、弾の下をくぐって反対側で立ち上がる。転がっている間は背中が丸く、姿勢が低い。比較を切ると立ったまま横へ滑り、弾に当たりそうに見える。",
  caution: "回転と移動の速さが合わないと、地面を滑っているように見える。円周の長さと移動距離を合わせるのが基本。無敵時間などのゲーム的な都合は、モーションの長さと合わせて設計する。",
  tips: [
    "移動距離は体の円周(2πr)に近づけると滑らない",
    "転がり始めに少ししゃがむ予備動作を入れると読みやすい",
    "立ち上がりで一瞬止めると、次の行動へのつながりが作れる",
    "カメラを追従させすぎると回転の勢いが消える",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "時刻 t だけの式で姿勢が決まるので、シーク・コマ送り・比較でも同じ姿になる。比較の off は効果なしの形に切り替える。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "主役の箱だけを頂点シェーダーで回しながら運ぶ例。デモでは使っていないので、検証は最小の舞台(箱の列)で描く。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL 版と同じ計算を、定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。先頭の // @verify 行が入口とプロファイルを示す。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Line SOP で 2 点を作る(0 番が主役、1 番が目標や基準)",
        "Attribute Wrangle(Run Over: Points)にこのコードを貼り、loop をスペアパラメータで出す",
        "Sphere を Copy to Points の左、ラングルを右の入力につなぐ",
      ],
      notes: "build.py は 3 つの時刻で値が期待どおりかと、球が 2 個コピーされることを確かめる作りになっている。",
      verified: true,
    },
  },
};
export default notes;
