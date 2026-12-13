/* 横ずれのグリッチ登場 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/glitch-slice.glsl|.hlsl・houdini/glitch-slice/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "帯ごとにずれる向きと量が違い、0.125 秒ごとに組み合わせが切り替わる。最初と最後でずれが強く、真ん中では形が安定して読める。ずれが大きい帯ほど差し色が強く乗る。",
  caution: "ずれは頂点でしか起きないので、帯の境目に頂点が無い形では帯が斜めに引き伸ばされる。高さ方向の分割を帯の数より細かくしておく必要がある。点滅に近い切り替えなので、長時間強いままにしない。",
  tips: [
    "乱数の種に帯の番号と切り替えの回数 floor(t × 8) を混ぜると、帯ごとに独立に切り替わる",
    "ずれの強さに包絡線を掛けると、登場で乱れて安定し、退場でまた乱れる流れが作れる",
    "まれに大きくずらす帯を混ぜると、均一な揺れではなく信号の乱れらしくなる",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "ShaderMaterial に GLSL タブのソースをそのまま渡す。uTime とずれの強さ uAmp(包絡線)を渡す。型検査と verify:render(描画・決定性・舞台裏の独立)を通した。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "WebGL でコンパイル・描画し、uTime を切り替え 1 回分進めると絵が変わることを確認したソース。`//== vertex ==` と `//== fragment ==` の見出しで 2 段に分けて渡す。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL 版と同じ計算を定数バッファ+頂点/ピクセルシェーダーで書いたもの。dxc(vs_6_0 / ps_6_0)でコンパイルを確認した(警告もエラー扱い)。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Sphere を置き、Primitive Type を Polygon Mesh にする(Rows 48・Columns 32)",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで time・amp・band を出し、time に $T、amp に包絡線の式を入れる",
      ],
      notes: "hython(Houdini 22.0)で組んで cook し、build.py の確認を通した。build.py は組んで cook し、結果を assert で確かめる形にしてある。",
      verified: true,
    },
  },
};
export default notes;
