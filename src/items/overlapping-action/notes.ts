/* 節ごとに遅れて動く(オーバーラップ) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/overlapping-action.glsl|.hlsl・houdini/overlapping-action/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "根元が向きを変えたあとも、先端はしばらく前の向きへ進み続けてから追いつく。節の列が波打つ形になる瞬間が、遅れの大きさを示している。",
  caution: "遅れを大きくしすぎると節同士がばらばらに見え、つながった物だと読めなくなる。先端の合計遅れは動きの周期の 1 割程度までに抑える。",
  tips: ["同じ動きを時間だけずらして各節に当てるのが一番簡単で壊れない", "先端ほど遅れを大きくすると、柔らかさが増す", "髪・尻尾・布の端など、根元から遠い部分に使う"],
  methods: {
    three: {
      lang: "ts",
      notes: "時刻 t だけの式で姿勢が決まるので、シーク・コマ送り・比較でも同じ姿になる。比較の off は「全部の節が一体で動く」の形に切り替える。",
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
