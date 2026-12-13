/* 拍動する膨らみ — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/inflate-pulse.glsl|.hlsl・houdini/inflate-pulse/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "表面の各点が法線の向きへ押し出されて膨らむ(球では半径が一様に増減する形になる)。膨らみ切る瞬間(t = 0.5s、2.5s、4.5s)に差し色が少し強くなり、周期 2 秒で 3 回脈打つことが分かる。",
  caution: "押し出しは頂点でしか起きないので、分割の粗い形では面が直線でつながり、膨らみが角ばって見える。法線は元の形のまま使うため、球以外の形では大きく膨らませると陰影が実際の形と合わなくなる。",
  tips: [
    "押し出し量は 0.5 + 0.5 sin で 0 から最大の間を往復させる。負の値にすると元の形より内側へへこむ",
    "周期はループ秒数の約数にする。6 秒ループに 2 秒周期なら 3 回で頭と尻が一致する",
    "膨らみに合わせて差し色や発光を少し足すと、拍の瞬間が読み取りやすくなる",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "ShaderMaterial に GLSL タブのソースをそのまま渡す。uTime を進めるだけで周期 2 秒で脈打つ。光と霧の uniform はデモの舞台と共有している。型検査と verify:render(描画・決定性・舞台裏の独立)を通した。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "WebGL でコンパイル・描画し、uTime を 0 から 0.5(拍の最大)へ進めると絵が変わることを確認したソース。`//== vertex ==` と `//== fragment ==` の見出しで 2 段に分けて渡す。",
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
        "「スペアパラメータを作る」ボタンで amp・pulse を出し、pulse に周期 2 秒の sin の式を入れる",
      ],
      notes: "hython(Houdini 22.0)で組んで cook し、build.py の確認を通した。build.py は組んで cook し、結果を assert で確かめる形にしてある。",
      verified: true,
    },
  },
};
export default notes;
