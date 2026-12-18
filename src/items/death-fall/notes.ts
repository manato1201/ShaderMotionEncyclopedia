/* 倒れるモーション — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/death-fall.glsl|.hlsl・houdini/death-fall/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "光る弾が当たった瞬間に体が傾き始め、だんだん速くなって地面に倒れる。着地で一度小さく跳ねてから静かになる。比較を切ると、立った姿から倒れた姿へ瞬間に切り替わり、重さが感じられない。",
  caution: "等速で倒れると人形が回転しているように見える。重力で加速する形(イーズイン)が要。実際のゲームではラグドールと組み合わせ、地形に沿わせることが多い。",
  tips: [
    "倒れる角度は時間の二乗に比例させると重力らしくなる",
    "着地の跳ねは減衰振動で、小さく短く",
    "倒れる前に一瞬のけぞる予備動作があると打撃が読める",
    "倒れた後の静止を長く取ると、死の確定が伝わる",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "時刻 t だけの式で姿勢が決まるので、シーク・コマ送り・比較でも同じ姿になる。比較の off は効果なしの形に切り替える。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "主役の箱だけを頂点シェーダーで倒す例。デモでは使っていないので、検証は最小の舞台(箱の列)で描く。",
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
