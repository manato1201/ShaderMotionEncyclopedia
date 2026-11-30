/* 暗転から明かりがつく — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/light-reveal.glsl|.hlsl・houdini/light-reveal/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "暗転の中に台座の輪だけが光り、まず環境光でマネキンの形がぼんやり浮かぶ(陰影はほとんどない)。次にキーライトが入ると左上から立体と床の影が生まれ、最後に逆光で肩と頭の縁に細い光が回って背景から切り離される。off では 3 つが一度に入るので、どの光が何をしているかが読めない。",
  caution: "1 灯ずつの間が長すぎると間延びし、短すぎると off と変わらない。ここでは 1 灯 0.8〜1 秒、間を 0.6 秒にしている。背景まで真っ黒にすると、環境光の段で形が背景に溶ける。逆光を強くしすぎると縁が白く飛ぶので、全部ついた状態で確かめる。",
  tips: [
    "灯ごとに「上がり始め・上がりきり」の 2 つの時刻を決め、smoothstep で強さを決める。t だけで決まる",
    "順番は 形(環境光)→ 立体(キー)→ 分離(逆光)。情報が 1 段ずつ増える順にする",
    "キーライトは強さではなく色に掛けると、別の調整(全体の明るさ)と喧嘩しない",
    "背景と霧の色も環境光と一緒に上げると、空間そのものが目を覚ますように見える",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "lightLevels で 3 つの強さを出し、applyLevels で HemisphereLight の強さ・キーの色・逆光の強さに当てる。デモでは天井の溜まり光をキーと一緒に、映り込みと背景・霧の色を環境光と一緒に上げている。逆光は全部ついたときに舞台の標準の 2.2 倍。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "ライトの仕組みを使わず、3 つの項をフラグメントシェーダーで足す例。逆光の項は「縁(視線と法線の角度)× 光が後ろから来ているか」。デモでは使っていないので、検証は最小の舞台(箱の列)で描き、時間を進めると絵が変わることを確かめている。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL 版と同じ計算。dxc で vs_6_0 / ps_6_0 としてコンパイルを確認。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Sphere(Primitive Type: Polygon Mesh・Rows 24・Columns 48)を作り、Normal SOP で点の法線を付ける",
        "Attribute Wrangle(Run Over: Points)にこのコードを貼り、ambient・key・rim・out それぞれの _from / _to と、3 成分の cam・key_dir・rim_dir をスペアパラメータで出す",
        "f@ambient・f@key・f@rim を見るか、Cd で 3 つを足した明るさを見る",
      ],
      notes: "VEX には smoothstep がないので smooth を使う。hython(Houdini 22.0・24fps)で組み、0 秒ですべて 0、1.8 秒で環境光だけ、3.4 秒でキーまで、5.0 秒で逆光の項まで入り、8 秒で再び 0 になることを確かめている(houdini/light-reveal/build.py)。",
      verified: true,
    },
  },
};
export default notes;
