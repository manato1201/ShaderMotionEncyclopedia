/* 幕が左右に開いて現れる — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/curtain-open-reveal.glsl|.hlsl・houdini/curtain-open-reveal/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "幕が左右へ寄りながら細く集まり、中央の継ぎ目から主役が現れる。ひだの間隔が横の縮小で詰まり、布の寄りが読める(縦縞の濃淡自体は幕に固定)。",
  caution: "幕を寄せるだけでは布の量が減って見える。このデモは幅を 0.55 倍に縮め波も浅くするので、量の保存ではなく寄った見た目を優先している。幕の端が枠の外へ出る場合は、枠の柱で隠す。",
  tips: ["継ぎ目の縁に弱い光を置くと、開き始めの位置が分かる", "主役は幕より少し奥に置き、開く前は完全に隠れる幅にする", "開く速さは始めと終わりを緩めると、重い幕らしくなる"],
  methods: {
    three: {
      lang: "ts",
      notes: "ShaderMaterial に GLSL タブのソースをそのまま渡す。uProgress を時間で動かすだけでループし、光と霧の uniform はデモの舞台と共有している。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "デモが実際に使っているソース。`//== vertex ==` と `//== fragment ==` の見出しで 2 段に分けて渡す。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL と同じ計算(霧は除く)。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Sphere を置き、Primitive Type を Polygon Mesh にする(Rows 48・Columns 64)",
        "Attribute Wrangle をつなぎ、Run Over を Primitives にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで progress・fold_freq・edge_width を出し、progress にキーを打つ",
        "Cd の縁は 1 を超える色なので、レンダーで発光(エミッション)に回すと光る",
      ],
      notes: "Houdini 版は幕の移動とひだは再現せず、球の面を中央からの順で消す近似で、field は 0.02〜0.98 に寄せてある。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
  },
};
export default notes;
