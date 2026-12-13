/* 予備動作と伸縮(ためて跳ぶ) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/stretch-anticipation.glsl|.hlsl・houdini/stretch-anticipation/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "跳ぶ直前に球が横へ広がって沈み、その反動で縦に伸びながら跳び上がる。着地では潰れてから元の丸に戻る。比較では同じ高さまで跳ぶのに、力の予告がない分だけ唐突に見える。",
  caution: "伸縮の倍率を上げすぎるとゴム細工のようになり、重い物の印象が消える。体積が保たれるよう、縦に伸ばしたら横を細くする。",
  tips: ["予備動作は本動作と逆向き・短めに。ため 0.6 秒に対して跳躍 1.2 秒が目安", "伸びは速度が一番大きい上昇と下降で強く、頂点では丸に戻す", "着地の潰れは一瞬だけにして、すぐ戻すと弾力が出る"],
  methods: {
    three: {
      lang: "ts",
      notes: "時刻 t だけの式で姿勢が決まるので、シーク・コマ送り・比較でも同じ姿になる。比較の off は「ためも伸縮もなしで跳ぶ」の形に切り替える。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "主役の箱だけを頂点シェーダーで動かす例。デモでは使っていないので、検証は最小の舞台(箱の列)で描き、時間を進めると絵が変わることを確かめている。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL 版と同じ計算を HLSL で書いたもの。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Line SOP で 2 点を作る(0 番が主役、1 番が目標や基準)",
        "Attribute Wrangle(Run Over: Points)にこのコードを貼り、loop をスペアパラメータで出す",
        "Sphere を Copy to Points の左、ラングルを右の入力につなぐ",
      ],
      notes: "build.py は 3 つの時刻で値が期待どおりかと、球が 2 個コピーされることを確かめる作り。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
  },
};
export default notes;
