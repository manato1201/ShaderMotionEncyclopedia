/* めくる波(カードを列ごとに返す) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/flip-wave-cards.glsl|.hlsl・houdini/flip-wave-cards/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "めくれている列だけが薄く見え、左側は裏面の差し色、右側は表面のままという境目が右へ進むところを見る。行はそろって動くので、境目は縦の線になる。",
  caution: "回転軸をカードの中心に置かないと、めくるたびに位置がずれて格子が崩れる。裏面の色を表面と大きく変えると、境目が一目で分かる。戻しは 4.7s から全列同時にめくり返すので、波は往復せず一斉に戻る。",
  tips: [
    "回転は進み具合 × 180 度で決め、進み具合は smoothstep で両端を滑らかにする",
    "裏面は薄い板を重ねて作ると、表裏で色を分けられる",
    "列の遅れを短くすると、境目が速く掃いて勢いが出る"
],
  methods: {
    three: {
      lang: "ts",
      notes: "遅れ = 列 / 6 × 2.0s、角度 = 進み具合 × 180°。時刻 t と比較の on だけで姿が決まるので、シークしても同じ絵になる。比較の off は遅れを 0 にして全部をそろえる。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "箱を InstancedMesh で 28 個描き、gl_InstanceID から列と行を求めて頂点シェーダーで遅れと姿を決める例。デモでは使っていないので、検証は最小の舞台でインスタンス描画し、時間を進めると絵が変わることを確かめている。",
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
        "Grid SOP を Points にして 7 × 4 点を間隔 0.68 で並べる(行間隔はコードで 0.82 に置き直す)",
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
