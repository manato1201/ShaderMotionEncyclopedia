/* 球と立方体のモーフ — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/shape-morph.glsl|.hlsl・houdini/shape-morph/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "角が先に立ち、面が平らになっていく途中(t = 2.0s 付近)が一番モーフらしく見える。立方体の位置は中心からの向きを一番大きい成分で割って求めるので、頂点は放射状に動く。",
  caution: "対応は向きだけで決まるため、凹みのある形や向きで決まらない形には使えない。法線も球と立方体で混ぜているが、途中の形の正確な法線ではないので、陰影は近似になる。",
  tips: [
    "立方体の位置は dir / max(|dir.x|, |dir.y|, |dir.z|) × 半辺 で求まる。軸の符号は保たれる",
    "球の分割を細かくするほど角が鋭くなる。粗いと角が丸く潰れる",
    "割合に smoothstep を掛けると、出入りがゆっくりになって形の変化を追いやすい",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "球のジオメトリに GLSL タブのソースを渡し、uMorph を時間で動かす。立方体の位置は頂点シェーダーで向きから求める。型検査と verify:render(描画・決定性・舞台裏の独立)を通した。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "WebGL でコンパイル・描画し、uMorph を 0 から 1 へ変えると絵が変わる(GLSL 自体に時間の uniform は無い)ことを確認したソース。`//== vertex ==` と `//== fragment ==` の見出しで 2 段に分けて渡す。",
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
        "Geometry の中に Sphere を置き、Primitive Type を Polygon Mesh にする(Rows 48・Columns 64)",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで morph を出し、0 から 1 へキーを打つ",
      ],
      notes: "hython(Houdini 22.0)で組んで cook し、build.py の確認を通した。build.py は組んで cook し、結果を assert で確かめる形にしてある。",
      verified: true,
    },
  },
};
export default notes;
