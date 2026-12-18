/* 押した場所から広がるUI遷移 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/transform-origin-from-trigger.glsl|.hlsl・houdini/transform-origin-from-trigger/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "カードと珊瑚色の残像の輪郭が、右下のアイコン(白い輪の印)から画面中心へ広がっていく軌跡を見る。onでは開き始めのカード中心がアイコン位置に一致し、offでは残像も画面中心から現れてアイコンとの関係が見えない。",
  caution: "起点が画面端に近いと広がり方が偏って見える。原点の移動と拡縮を混ぜると追跡しにくい。",
  tips: ["変形原点をトリガーの中心に合わせる", "閉じるときも同じ点へ戻すと迷子にならない"],
  methods: {
    three: {
      lang: "ts",
      notes: "ホーム画面のアイコン格子と開くカードを作り、カードの拡縮の原点をonではアイコン位置、offでは画面中心に置く。開閉は進行度だけで決める。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "拡大の原点を押したアイコンの位置に置くUI遷移の芯。原点からの相対座標をスケールで割ってカードを引くので、アイコンから広がって見える。uvを入力に芯の計算を行い、色と変位へ反映する。uOn=0が比較のoff。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL版と同じ芯の計算を、定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。dxcでコンパイル確認済み。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置き、Orientation を XY Plane、Size を 4 × 2.25、Rows 45・Columns 80 にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "スペアパラメータ time・loop・on・amount を出し、time にキーを打つ",
        "Cd が色、value が芯の量になる。on を 0 にすると比較の off になる",
      ],
      notes: "グリッドの各点をuvとして同じ芯の計算を評価し、Cdに色、valueに芯の量、変位を点位置へ書く。on=0が比較のoff。Houdini 22.0 の hython で組んで cook し、確認した。",
      verified: true,
    },
  },
};
export default notes;
