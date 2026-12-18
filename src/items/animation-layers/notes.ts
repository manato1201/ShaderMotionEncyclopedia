/* アニメーションレイヤー — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/animation-layers.glsl|.hlsl・houdini/animation-layers/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor:
    "脚と左腕は歩行のリズムを保ったまま、右腕だけが上がって手を振る。後方の半透明の残像は少し前の姿勢で、脚の歩行と手振りが同時に進んでいることが分かる。重みが上がるにつれて右腕の振りが歩行の腕振りから手振りへ移り変わり、下がると歩行に戻る。頭もこちらを向いて挨拶らしくなる。",
  caution:
    "重みを瞬間に切り替えると腕が跳ぶ。出入りは 0.5 秒以上かけて滑らかにすること。全身に同じ重みを掛けると歩行まで崩れるので、部位ごとのマスク(上半身だけ等)が要る。",
  tips: [
    "部位ごとの重みマスク(脚 0・腕 1 など)で土台の動きを守る",
    "重みの出入りは滑らかなカーブで 0.5 秒以上かける",
    "関節の角度を線形に混ぜるだけで十分らしくなる",
    "頭の向きなど小さい部位も一緒に重ねると意図が伝わる",
  ],
  methods: {
    three: {
      lang: "ts",
      notes:
        "歩行の関節角と手振りの関節角を、部位ごとの重みで混ぜて時刻 t の関数として計算する。on/off は上半身レイヤーの重みの有無で切り替える。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes:
        "関節の位置を頂点シェーダーで求める例(インスタンス描画)。歩行と手振りの角度を重みで混ぜる計算は Three.js 版と同じ。デモ本体は Three.js 側で同じ計算をする。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "関節の位置を頂点シェーダーで求める例(SV_InstanceID が関節の番号)。GLSL 版と同じ計算。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置き、Orientation を XY Plane、Size を 1.2 × 1.8、Rows 4・Columns 3 にする(12 点 = 関節)",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで time・loop・effect_on・layer_weight を出し、time にキーを打つ",
        "各点が関節の位置になるので、Copy to Points で小さな球を置くと骨格の動きが見える",
      ],
      notes: "グリッドの各点を関節の位置へ移し、P(位置)と Cd(部位の色)、amount(上半身レイヤーの重み)を書く。effect_on を 0 にすると全身が歩行だけになる。",
      verified: true,
    },
  },
};
export default notes;
