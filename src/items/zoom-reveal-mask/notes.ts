/* 円のマスクと拡大で現れる — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/zoom-reveal-mask.glsl|.hlsl・houdini/zoom-reveal-mask/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "光る円の縁が外へ広がり、円盤の外形は少しずつ小さくなって定寸に落ち着く。同心円の濃淡は世界座標で決まるため、模様自体は縮まない。枠が静止しているので、倍率の変化が相対的に読める。",
  caution: "倍率を変えるとマスクの外の部分も動くので、縁の近くで模様が流れて見える。倍率の変化は 1.2〜1.5 倍の範囲に収めると落ち着く。",
  tips: ["円の縁の光は細く保ち、マスクの境界であることを示す", "同心円の濃淡を入れると、倍率の変化が一目で分かる", "静止した外枠を置くと、拡大と縮小の基準になる"],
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
        "「スペアパラメータを作る」ボタンで progress・radius・edge_width を出し、progress にキーを打つ",
        "Cd の縁は 1 を超える色なので、レンダーで発光(エミッション)に回すと光る",
      ],
      notes: "面単位の出現順として同じ field を計算する。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
  },
};
export default notes;
