/* 平面反射(床に映る天井の光) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/planar-reflection.glsl|.hlsl・houdini/planar-reflection/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "床に天井の光の帯が3本映り、斜めから見る遠い所ほどフレネルで反射が強い。近くの床でも帯が読めるよう、フレネルには下駄(0.32)を履かせてある。さざ波は時間で動く波ではなく静的なノイズで、上げると映り込みの縁が空間的に歪む。",
  caution: "このデモは天井を一枚の平面として引く簡略化で、物同士の映り込みは扱わない。天井の絵の縮尺は、帯が床の範囲に収まるよう絵に合わせてある(実物の帯の位置とは厳密には一致しない)。実物では反転させたシーンをもう一度描く方法が一般的で、描画コストがほぼ倍になる。",
  tips: ["反射はフレネルで混ぜ、斜めから見る遠くほど強くする", "法線に小さなさざ波を入れると、水面や磨いた床らしくなる", "映す範囲を平面の近くに限ると、反転描画のコストを抑えられる"],
  methods: {
    three: {
      lang: "ts",
      notes: "反射した光線と天井平面(y=2.3)の交点で天井テクスチャを引く簡略化。物同士の映り込みは扱わない。 ShaderMaterial に GLSL タブのソースをそのまま渡し、光と霧の uniform はデモの舞台と共有している。",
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
        "「スペアパラメータを作る」ボタンで cam_pos・light_dir・on・reflection・ripple を出す",
      ],
      notes: "verify:hlsl と verify:houdini で確認した。build.py は cook して fresnel と Cd の属性ができ、値に広がりがあるかパラメータ変更で平均が変わることを確かめる作りになっている。点ごとの計算なので、画素単位の効果は近似になる。",
      verified: true,
    },
  },
};
export default notes;
