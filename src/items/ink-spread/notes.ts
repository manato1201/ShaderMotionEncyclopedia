/* インクが広がって現れる — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/ink-spread.glsl|.hlsl・houdini/ink-spread/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "種の点からインクがにじみ、縁が指のように伸びたり引っ込んだりしながら広がる。比較の off では縁がきれいな円になる。広がり切る直前まで、濡れた縁が少し明るく光る。",
  caution: "ノイズの振幅を大きくしすぎると、遠くの島が先に現れて広がりのつながりが見えなくなる。振幅は距離の範囲(0〜1)に対して 0.2〜0.4 程度に抑える。",
  tips: [
    "距離は種の方向との角度で測る。球面では表面の距離が角度に比例する",
    "しきい値は progress × (1 + 振幅) − 振幅の半分とする。progress = 0 で何もなく、1 で一番遠い所まで届く",
    "縁のすぐ内側だけ明るくすると、濡れて光るインクの感じが出る",
    "ノイズは物体の座標で取る。回転させてもにじみの形が物体に付いてくる",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "ShaderMaterial に GLSL タブのソースをそのまま渡す。uProgress と uTime を時間で動かす。デモでは形の見当が付くよう、薄い影の球を重ねている。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "デモが実際に使っているソース。縁の光が uTime でゆっくり脈打つので、時間を進めると絵が変わる。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL 版の芯の計算を HLSL で書いた(霧は省略)。dxc(vs_6_0 / ps_6_0)でコンパイルを確認した(警告もエラー扱い)。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Sphere を置き、Primitive Type を Polygon Mesh にする(Rows 48・Columns 64)",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで progress・noise_amp・noise_scale を出す",
        "ink 属性が 0 の点を消すと、にじんだ形だけが残る",
      ],
      notes: "hython(Houdini 22.0)で組んで cook し、build.py の確認を通した。build.py は組んで cook し、ink と Cd の属性ができることを確かめる形にしてある。",
      verified: true,
    },
  },
};
export default notes;
