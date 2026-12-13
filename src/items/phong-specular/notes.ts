/* フォン鏡面反射(反射ベクトルの山) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/phong-specular.glsl|.hlsl・houdini/phong-specular/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "球と結び目の表面に、光の反射方向と視線が揃う所だけ小さな山が立つ。揺れに合わせて山が表面を滑り、指数を上げると山が狭く鋭くなるのが分かる。",
  caution: "エネルギー保存をしないので、指数を上げるほどハイライトの総量が減って暗く感じる。視線が浅い縁では山が急に切れることがあり、GGX のような裾の長さは出ない。",
  tips: [
    "指数は 8・32・128 のように段階で変えると質感の違いが読みやすい",
    "影の側へハイライトが漏れないよう、実装では smoothstep(0, 0.08, N·L) で門をかけている",
    "Blinn-Phong はハーフベクトルで代用し、山の形が少し違う",
    "法線マップで法線を崩すと、山が素材の凹凸に沿って割れる",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "ShaderMaterial に GLSL タブのソースをそのまま渡し、光と霧の uniform はデモの舞台と共有している。uOn で比較の off / on を切り替える。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "デモが実際に使っているソース。`//== vertex ==` と `//== fragment ==` の見出しで 2 段に分けて渡す。",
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
        "「スペアパラメータを作る」ボタンで cam_pos・light_dir・on・shininess・spec_strength を出し、on を 0 / 1 で切り替えて比べる",
      ],
      notes: "build.py は cook して term と Cd の属性ができること、on / off のどちらかで term に幅があること、on = 0 でも cook できることを確かめる組み立てになっている。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
  },
};
export default notes;
