/* 屈折ガラス(背景がずれて見える) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/refraction-glass.glsl|.hlsl・houdini/refraction-glass/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "球の向こうの縦縞が、球の縁に近いほど大きくずれて歪む。正面では縞がほぼそのまま見え、輪郭では環境の反射が重なる。",
  caution: "Three.js・GLSL・HLSL は球に入るときと出るときの 2 回曲げる(像が上下左右に入れ替わる)。出口の位置は半径の分かる球として解いているので、ほかの形にはそのまま使えない。背景は一枚の平面として引く簡略化で、Houdini は入るときの 1 回だけを計算する。実物では画面の描画結果を引く方法が一般的で、その場合は手前の物が映り込む事故に注意する。屈折の強さスライダーは屈折方向と直進方向の混合比で、1を超えると物理的な屈折角を超えて外挿する。",
  tips: ["屈折の比 eta は 1/IOR。空気からガラスへ入る場合の値を使う", "反射と屈折はフレネルで混ぜ、輪郭ほど反射を強くする", "背景を引く座標は、屈折した光線と背景平面の交点から作るとずれが正確になる"],
  methods: {
    three: {
      lang: "ts",
      notes: "屈折した光線と背景平面(z=-1.35)の交点で背景テクスチャを引く簡略化。厚みと裏面は扱わない。 ShaderMaterial に GLSL タブのソースをそのまま渡し、光と霧の uniform はデモの舞台と共有している。",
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
        "「スペアパラメータを作る」ボタンで cam_pos・light_dir・on・ior・bend を出す",
      ],
      notes: "verify:hlsl と verify:houdini で確認した。build.py は cook して bend_angle と Cd の属性ができ、値に広がりがあるかパラメータ変更で平均が変わることを確かめる作りになっている。点ごとの計算なので、画素単位の効果は近似になる。",
      verified: true,
    },
  },
};
export default notes;
