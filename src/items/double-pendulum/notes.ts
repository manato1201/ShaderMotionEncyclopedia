/* 二重振り子(関節がもう一つある) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/double-pendulum.glsl|.hlsl・houdini/double-pendulum/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "先端の残像が描く曲線が、単なる円弧ではなく輪やうねりを作る。比較を切ると関節が固まり、全体が一本の振り子として素直な円弧に戻る。二つの腕の角度が逆向きになる瞬間に先端が跳ねる。",
  caution: "本物の二重振り子は大振幅でカオスになり、閉じた式では表せない。ここは周波数比 1+√2 ≈ 2.41 を 12/5 = 2.4 に丸めた二つのコサインの重ね合わせで、振幅や係数は見た目用に決めた近似（固有モードの振幅比そのものではない）。回転や跳ね返りは再現しない。カオスが要るなら数値積分が要る。",
  tips: [
    "小振幅では二つのモードの重ね合わせで書ける。比を整数に丸めるとループが閉じる",
    "先端の残像を残すと、関節の自由度が増えたことが一目で分かる",
    "大振幅のカオスを見せたいときは、初期条件を固定した数値積分を焼き付ける",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "二つの腕の角度を二つのコサインの重ね合わせで返す。比較の off は第二の腕の角度を第一にそろえて関節を固定する。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "先端とその残像 25 個をインスタンス描画し、残像は時刻をずらして同じ式で求める例。デモでは使っていないので、検証は最小の舞台で描き、時間を進めると絵が変わることを確かめている。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL 版と同じ計算を SV_InstanceID で行う。 verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Line SOP で 26 点を並べる(先端と残像 25 個の種)",
        "Attribute Wrangle(Run Over: Points)にこのコードを貼り、loop・count・arm・amp1・amp2 をスペアパラメータで出す",
        "Sphere を Copy to Points の左、ラングルを右の入力につなぐ",
      ],
      notes: "Line SOP の 26 点を先端と残像に割り当てる。build.py は t=0 と t=LOOP で姿が一致し、LOOP/4 で動いていることを確かめる。 verify:hlsl と verify:houdini で確認した。",
      verified: true,
    },
  },
};
export default notes;
