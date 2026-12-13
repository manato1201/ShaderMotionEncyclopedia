/* ばらばらの順番(固定シードの乱数) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/random-delay-order.glsl|.hlsl・houdini/random-delay-order/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "近くの物どうしでも順番が関係なく、画面のあちこちでぽつぽつと浮き上がるところを見る。山の最中の物が差し色になり、終わると元の色に戻るので、散らばり方が一目で分かる。",
  caution: "本当の乱数を毎フレーム引くと、シークしたときに絵が変わってしまう。番号から決まるハッシュにすれば、ばらばらでも決定的になる。遅れの分布が偏ると一部の場所だけ固まって動くので、ハッシュの質も見ること。",
  tips: [
    "遅れは番号のハッシュで決め、シードを変えれば別の散らばりになる",
    "全部が終わる時刻は開始 + 遅れの最大 + 山の幅で見積もれる",
    "UI では遅れの上限を短くすると、ばらばらでも待たされ感が出ない"
],
  methods: {
    three: {
      lang: "ts",
      notes: "遅れ = hash(番号 + 1) × 2.4s。時刻 t と比較の on だけで姿が決まるので、シークしても同じ絵になる。比較の off は遅れを 0 にして全部をそろえる。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "箱を InstancedMesh で 48 個描き、gl_InstanceID から列と行を求めて頂点シェーダーで遅れと姿を決める例。デモでは使っていないので、検証は最小の舞台でインスタンス描画し、時間を進めると絵が変わることを確かめている。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "SV_InstanceID から列と行を求め、GLSL と同じ計算をする。verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Grid SOP を Points にして 8 × 6 点を間隔 0.44 で並べる",
        "Attribute Wrangle(Run Over: Points)にこのコードを貼り、loop・start・spread・duration・reset・cols・rows・spacing をスペアパラメータで出す",
        "Box を Copy to Points の左、ラングルを右の入力につなぐ",
        "delay と amount の属性を見ると、遅れの順番と進み具合を数値で確かめられる",
      ],
      notes: "verify:hlsl と verify:houdini で確認した。build.py は cook して delay の幅と amount の変化、コピー個数を assert する作りにしてある。",
      verified: true,
    },
  },
};
export default notes;
