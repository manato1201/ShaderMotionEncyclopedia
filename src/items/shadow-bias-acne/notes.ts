/* 影の縞(アクネ)を消すバイアス — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/shadow-bias-acne.glsl|.hlsl・houdini/shadow-bias-acne/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "屋根の左半分(バイアスなし)の斜めの縞模様と、右半分(バイアス0.18)で縞が消えて球の影だけが残る面を比べる。offでは屋根全体に縞が出る。ラボでバイアスを指定すると屋根全体にその値がかかり、上げ過ぎると球の影が離れて浮く。",
  caution: "バイアスは面の傾きが浅いほど多く要る。固定値で済ませると、浅い面では縞が残り、正面の面では影が離れる。傾きに応じた slope-scaled bias や法線バイアスの併用が定石になるが、このデモにはどちらも入っていない。",
  tips: [
    "深度バイアスと法線方向へずらす normal bias を併用すると安定する",
    "影マップの解像度を上げると、必要なバイアス自体が小さくなる",
    "縞の間隔はテクセルの大きさで決まる。間隔から解像度の不足が読める",
    "影が離れるピーターパン現象が出たらバイアスの上げ過ぎを疑う",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "屋根の斜面のシェーダーで縞状の誤判定と球の影を再現し、バイアスの値で縞の強さと影のずれを決める。通常の on では左半分をバイアスなし・右半分を0.18にして1枚の屋根で比べる表示。縞の間隔と濃さは読み取りのため誇張した近似で、深度比較そのものは GLSL/HLSL 版が担う。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "縞と影の判定を単体で示す計算例。`//== vertex ==` と `//== fragment ==` の見出しで 2 段に分けて渡す。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL と同じ計算(霧を含む)を定数バッファ+頂点/ピクセルシェーダーで書いた。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Sphere を置き、Primitive Type を Polygon Mesh にする(Rows 48・Columns 64)",
        "Normal SOP をつなぎ、Add Normals to を Points にして点の法線 N を作る",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで cam_pos・light_dir・on・bias_value・texel を出し、on を 0 / 1 で切り替えて比べる",
      ],
      notes: "build.py は cook して term と Cd の属性ができること、on / off のどちらかで term に幅があること、on = 0 でも cook できることを確かめる組み立てになっている。Houdini側の term はアクネの判定だけで、球の影は含まない。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
  },
};
export default notes;
