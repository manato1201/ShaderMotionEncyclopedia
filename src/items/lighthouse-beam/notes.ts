/* 灯台の回る光 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/lighthouse-beam.glsl|.hlsl・houdini/lighthouse-beam/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor:
    "光の束が周りの柱の上を通りながら回っていく(束の下端は柱の頭より上を通るので、実際に光るのは目印の球)。+X 側の目印の柱は、束が正面を向いた一瞬だけ強く光って、すぐに暗くなる。固定の光の off と比べると、回転が「どこが今照らされているか」という時間の目盛りになっていることが分かる。",
  caution:
    "束の円錐を不透明にすると、光ではなく固い棒に見える。半透明で加算合成にし、実際の照明は SpotLight に任せると、物の表面の明るさと束の見た目がそろう。回転を速くしすぎると目印の明滅が読めなくなるので、1 回転 8 秒程度のゆっくりした周期が目安。",
  tips: [
    "角度は θ = 2πt/ループ秒数。一定の速さで回すだけで、頭と尻がつながる",
    "目印の明るさは pow(max(cosθ, 0), 18)。指数を大きくすると光る時間が短く鋭くなる",
    "束の円錐は頂点を灯室に置き、横倒しにして回転グループに入れる",
    "周りに等間隔の柱を置くと、束が今どこを向いているかが一目で分かる",
  ],
  methods: {
    three: {
      lang: "ts",
      notes:
        "角度は beamAngle(t, on)、目印の明るさは passIntensity(角度) の式だけで決まる。デモは束の円錐と SpotLight の向きをその角度に合わせ、目印の発光を passIntensity に連動させている。off は -0.7rad で固定。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes:
        "ワールド座標の atan(z, x) と束の回転角の差から明るさを求め、箱の列を照らす例。デモでは使っていないので、検証は最小の舞台(箱の列)で描き、時間を進めると明るい場所が移ることを確かめている。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes:
        "GLSL 版と同じ計算を HLSL で書いたもの。dxc(vs_6_0 / ps_6_0)でコンパイルを確認した(警告もエラー扱い)。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "円周上に 36 点を並べる(半径 4.2。build.py では Python SOP で作っている)",
        "Attribute Wrangle(Run Over: Points)にこのコードを貼り、loop・on をスペアパラメータで出す",
        "brightness と Cd 属性が付く。再生すると明るい点が円周を回る",
      ],
      notes:
        "hython(Houdini 22.0)で組んで cook し、build.py の確認を通した。build.py は cook して、束が通過する点で明るさが最大になること、反対側がほぼ 0 であること、t=0 と t=8 で一致することを確かめる形にしてある。",
      verified: true,
    },
  },
};
export default notes;
