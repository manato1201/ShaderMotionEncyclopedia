/* 枠をくぐって別の場所へ — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/portal-push.glsl|.hlsl・houdini/portal-push/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "最初は柱の部屋の中に門が立ち、その開口の中にだけ青緑の空と水盤が見えている。門の外側には柱の列が奥まで続いているので、開口の中が別の場所だと分かる。カメラが開口を抜けた瞬間に周りが水盤の部屋になり、後半に後ろへ下がると、開口の中に水盤を残したまま柱の部屋へ戻る。off では開口の中も柱の列のままで、くぐった瞬間に画面全体がカットで切り替わる。",
  caution: "カメラは必ず開口の中を通す。開口の外で枠の面を越えると、どちらの場所にいるかの判定が食い違う(ここではカメラの z の符号で決めている)。2 つの場所は同じ空間に重なっているので、影は片方の場所の床にだけ落とす(ここでは水盤の部屋の物は影を落とさず、床も影を受けない)。枠そのものはどちらの場所にも属させない。",
  tips: [
    "判定は「カメラから画素の点への線が、枠の面を開口の内側で横切るか」だけ。横切れば向こうの場所、それ以外はカメラがいる側の場所",
    "各場所の物の素材に、属する場所の番号と discard を 1 か所足す(Three.js なら onBeforeCompile)。描画先やステンシルは要らない",
    "向こうの場所には自分の床と空(背景)を置き、開口の中が全部その場所の物で埋まるようにする",
    "同じ判定は舞台裏のカメラにもそのまま効く。カメラの位置は cameraPosition(描画中のカメラ)を使う",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "portalMaterial で素材に場所の番号と判定を足す。デモでは柱の部屋の物・舞台の床・軸の線を A、水盤の部屋の物・床・空の球を B にしている。off は uPortalOn = 0(カメラがいる側の場所だけを見せる)。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "最小の舞台(箱の列)の形 1 つを、見えている場所の色(A = 石の色、B = 青緑)で塗り分けて、判定だけを見せる例。カメラの経路のビュー行列も頂点シェーダーで組む。デモでは使っていないので、検証はこの舞台で描き、時間を進めると絵が変わることを確かめている。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "場所ごとの物のピクセルシェーダーで判定し、違う場所なら clip で捨てる形。dxc で vs_6_0 / ps_6_0 としてコンパイルを確認。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Camera を作り、Translate Z(tz)に枠をくぐるキーを打つ",
        "2 つの場所の点(ここでは同じ位置の Grid を 2 つ)に、それぞれ Attribute Wrangle で i@world = 0 / 1 を付けて Merge する",
        "Attribute Wrangle(Run Over: Points)にこのコードを貼り、3 成分の cam・portal_rect と portal_z・portal_on(整数)をスペアパラメータで出す。cam には ch(\"/obj/portal_cam/tx\") などの式を入れる",
        "Blast の Group に @visible==0、Group Type に Points を入れて、見えない点を消す",
      ],
      notes: "hython(Houdini 22.0・24fps)で組み、枠の手前(tz 3.53)では B の点が開口の中の 328 点だけ、くぐった後(tz −3.66)では A の点が振り返った開口の中の 320 点だけ見えること、カットでは手前から B が 0 点になること、どのときも A と B を合わせて 1029 点(各位置で片方だけ)になることを確かめている(houdini/portal-push/build.py)。",
      verified: true,
    },
  },
};
export default notes;
