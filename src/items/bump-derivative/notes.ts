/* 微分バンプ(高さの画面微分で法線を曲げる) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/bump-derivative.glsl|.hlsl・houdini/bump-derivative/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "同心円と点の模様に、光の向きに応じた明暗の縁が付いて浮き彫りに見える。板が揺れると明るい縁と暗い縁の位置がずれるが、輪郭そのものは平らなままである。",
  caution: "輪郭は変形しないので、斜めから見ると薄さがばれる。高さの変化が急な所では微分が大きくなり、陰影が粗くなる。",
  tips: ["高さは0..1に収め、強さは一つの係数でまとめて調整する", "微分は画面の画素単位なので、解像度が変わっても見た目が大きく変わらない", "輪郭の近くでは法線の曲げを弱めると、平らさが目立ちにくい"],
  methods: {
    three: {
      lang: "ts",
      notes: "高さ関数の画面微分と位置の微分から、法線の摂動をその場で組み立てる。 ShaderMaterial に GLSL タブのソースをそのまま渡し、光と霧の uniform はデモの舞台と共有している。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "デモが実際に使っているソース。`//== vertex ==` と `//== fragment ==` の見出しで 2 段に分けて渡す。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "verify:hlsl と verify:houdini で確認した。GLSLと同じ計算で、霧は含まない。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Sphere を置き、Primitive Type を Polygon Mesh にする(Rows 48・Columns 64)",
        "Normal SOP をつなぎ、Add Normals to を Points にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで cam_pos・light_dir・on・bump_strength・pattern_scale を出す",
      ],
      notes: "verify:hlsl と verify:houdini で確認した。build.py は cook して height と Cd の属性ができ、値に広がりがあるかパラメータ変更で平均が変わることを確かめる作りになっている。Houdini側の高さは同心円だけで、格子の点は含まない。点ごとの計算なので、画素単位の効果は近似になる。",
      verified: true,
    },
  },
};
export default notes;
