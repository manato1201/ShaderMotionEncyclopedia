/* トゥーンの段階陰影 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/toon-ramp.glsl|.hlsl・houdini/toon-ramp/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "球を見ると、明るい面・中間・影の 3 つの帯がくっきり分かれ、帯の境目だけがごく細くにじんでいる。マネキンが回ると、腕や頭の丸みに沿って帯の線が滑っていく。ハイライトは小さな円で切り抜かれ、なめらかな陰影のときのようにぼけて広がらない。",
  caution: "段の境目は N·L の等高線なので、法線が粗いメッシュや平らな面の多い形では線がガタガタになったり、面ごと一斉に段が変わったりする。ShaderMaterial のままでは影を受けないので、地面に落ちる影や自分の影を段に入れたいときは、シャドウマップの参照を足して N·L と掛けてから丸める。",
  tips: [
    "丸める前の値は N·L(0..1)にする。0.5 を足して半分に縮める式(ハーフランバート)を使うと影の段が細くなり、明るい印象になる",
    "境目のぼかしは N·L で 0.01〜0.03 くらい。0 にすると画面の解像度によってはギザギザが出る",
    "影の段を真っ黒にせず、環境光を法線で変えないで平らにすると、影の面が 1 色にまとまる",
    "段の数を素材ごとに変えず、色だけ違う素材で同じ値を使うと絵柄がそろう(three.ts の setToonParams)",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "ShaderMaterial に GLSL タブのソースをそのまま渡す。マネキンの白・関節の灰・球の珊瑚色の 3 枚の素材に、段の数などを同じ値で配っている。光と霧の uniform はデモの舞台と共有している。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "デモが実際に使っているソース。uToon で「なめらか」と「段」を切り替えて比較に使っている。段の値は 0, 1/(steps−1), …, 1 になる。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "dxc で vs_6_0 / ps_6_0 としてコンパイルを確認(警告もエラー扱い)。GLSL と同じ ToonLevel 関数で丸めている。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Sphere を置き、Primitive Type を Polygon Mesh にする(Rows 64・Columns 96)",
        "Normal SOP をつなぎ、Add Normals to を Points にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで light_dir・steps・edge_soft を出す。Cd がビューポートの段の色になる",
      ],
      notes: "hython(Houdini 22.0)で組んで cook し、edge_soft 0 で toon の値が steps 3 なら 0 / 0.5 / 1 の 3 種、steps 5 なら 5 種になること、edge_soft を上げると境目に中間の値が出ること、光の正面の点が 1・裏側が 0 になることを確かめている(houdini/toon-ramp/build.py)。",
      verified: true,
    },
  },
};
export default notes;
