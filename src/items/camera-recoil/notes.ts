/* カメラのリコイル — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/camera-recoil.glsl|.hlsl・houdini/camera-recoil/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "発砲のたびに画面全体が上へ跳ね、銃口が持ち上がってからゆっくり戻る。的はその間も同じ場所にあるので、視点だけが動いていることが分かる。比較を切ると閃光だけが出て、視点は静止したままになる。",
  caution: "反動が大きいと酔いやすく、狙いも定まらなくなる。戻り切る前に次の発砲が来ると跳ねが積み重なるので、連射時は上限を設ける。実際のゲームでは照準のずれとカメラの跳ねを分けて調整することが多い。",
  tips: [
    "跳ね上がりは一瞬で、戻りはゆっくり。この非対称さが反動らしさになる",
    "銃のモデルにも同じ反動を少し大きく与えると手応えが増す",
    "横方向に小さなランダムを混ぜると単調にならない",
    "反動の大きさは武器の威力の記号として使い分ける",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "時刻 t だけの式で姿勢が決まるので、シーク・コマ送り・比較でも同じ姿になる。比較の off は効果なしの形に切り替える。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "主役の箱だけを頂点シェーダーで持ち上げる例。デモでは使っていないので、検証は最小の舞台(箱の列)で描く。",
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
