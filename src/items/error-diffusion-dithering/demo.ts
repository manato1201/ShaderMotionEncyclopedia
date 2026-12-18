/* 誤差拡散ディザ。額縁の風景画を白黒2階調に落としても、誤差を隣へ回すと
   点の密度で中間の濃淡が残る。off は単純な二値化で階調が潰れる。 */
import * as THREE from "three";
import { paintPhoto } from "../../kit/flat-picture-redraw";
import { fmt } from "../../kit/hud";
import { seeded } from "../../kit/painting";
import { canvas, pictureTexture } from "../../kit/scenery";
import { TAU } from "../../kit/math";
import type { Demo } from "../../demos/types";
const LOOP = 6;

const M=(c:string,r=0.85,mt=0)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:mt});
function mesh(geo:THREE.BufferGeometry,mat:THREE.Material,x=0,y=0,z=0){const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;return m;}
const box=(w:number,h:number,d:number,c:string,x=0,y=0,z=0,r=0.85)=>mesh(new THREE.BoxGeometry(w,h,d),M(c,r),x,y,z);
const ph=(t:number)=>((t/LOOP)%1+1)%1;

function canvasTex(w:number,h:number,draw:(g:CanvasRenderingContext2D,w:number,h:number)=>void){
  const c=document.createElement("canvas");c.width=w;c.height=h;
  const g=c.getContext("2d");if(!g)throw new Error("2d canvas");
  draw(g,w,h);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t;
}

const W = 320, Hh = 240;
function sceneGray(): Float32Array {
  // 元の絵は夕焼けの湖(空の階調・雲・山の重なり・水面の映り込み)。
  // 輝度へ落としてから、点の密度で読み分けられるよう濃淡を引き伸ばす。
  const [, g] = canvas(W, Hh);
  g.drawImage(paintPhoto("dusk", 960, 720), 0, 0, W, Hh);
  const img = g.getImageData(0, 0, W, Hh).data;
  const a = new Float32Array(W * Hh);
  for (let i = 0; i < W * Hh; i++) {
    const lum = (0.2126 * img[i * 4]! + 0.7152 * img[i * 4 + 1]! + 0.0722 * img[i * 4 + 2]!) / 255;
    // S字で中間調を広げ、暗部と明部を潰しすぎない
    const curved = lum * lum * (3 - 2 * lum);
    a[i] = Math.min(0.97, Math.max(0.03, 0.08 + curved * 0.86));
  }
  return a;
}
function toTex(pixels: Uint8Array): THREE.CanvasTexture {
  return canvasTex(W, Hh, (g) => {
    const img = g.createImageData(W, Hh);
    for (let i = 0; i < W * Hh; i++) {
      const v = pixels[i]! * 255;
      img.data[i * 4] = v; img.data[i * 4 + 1] = v * 0.98; img.data[i * 4 + 2] = v * 0.94; img.data[i * 4 + 3] = 255;
    }
    g.putImageData(img, 0, 0);
  });
}
const demo: Demo = {
  id: "error-diffusion-dithering", still: 1.5,
  setup(S) {
    S.studio({ floor: "plain", focus: new THREE.Vector3(0, 1.6, 0) });
    const gray = sceneGray();
    // Floyd–Steinberg 誤差拡散(実計算)
    const buf = Float32Array.from(gray);
    const dithered = new Uint8Array(W * Hh);
    let blackD = 0;
    for (let y = 0; y < Hh; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x;
      const old = buf[i]!;
      const nv = old > 0.5 ? 1 : 0;
      dithered[i] = nv; if (!nv) blackD++;
      const err = old - nv;
      if (x + 1 < W) buf[i + 1]! += (err * 7) / 16;
      if (y + 1 < Hh) {
        if (x > 0) buf[i + W - 1]! += (err * 3) / 16;
        buf[i + W]! += (err * 5) / 16;
        if (x + 1 < W) buf[i + W + 1]! += err / 16;
      }
    }
    const threshold = new Uint8Array(W * Hh);
    let blackT = 0;
    for (let i = 0; i < W * Hh; i++) { threshold[i] = gray[i]! > 0.5 ? 1 : 0; if (!threshold[i]) blackT++; }
    const texOn = S.track(toTex(dithered)), texOff = S.track(toTex(threshold));
    texOn.magFilter = texOff.magFilter = THREE.NearestFilter;
    // 額縁と壁(漆喰の粒と腰壁)、絵画灯、ベンチ
    const [wallCv, wg] = canvas(1024, 512);
    const wrnd = seeded(6102);
    const wallGrad = wg.createLinearGradient(0, 0, 0, 512);
    wallGrad.addColorStop(0, "#8a7a68");
    wallGrad.addColorStop(0.78, "#776855");
    wallGrad.addColorStop(1, "#5d5042");
    wg.fillStyle = wallGrad;
    wg.fillRect(0, 0, 1024, 512);
    for (let i = 0; i < 14000; i++) {
      wg.fillStyle = wrnd() < 0.5 ? "rgba(255,246,230,0.06)" : "rgba(30,22,16,0.08)";
      wg.fillRect(wrnd() * 1024, wrnd() * 512, 2, 2);
    }
    wg.fillStyle = "rgba(46,36,26,0.85)";
    wg.fillRect(0, 512 - 58, 1024, 6);
    wg.fillStyle = "rgba(255,246,230,0.13)";
    wg.fillRect(0, 512 - 52, 1024, 52);
    const wallTex = S.track(pictureTexture(wallCv));
    const wallMesh = mesh(new THREE.PlaneGeometry(9, 5.2),
      S.track(new THREE.MeshStandardMaterial({ map: wallTex, roughness: 0.95 })), 0, 2.6, -1.5);
    wallMesh.castShadow = false;
    S.scene.add(wallMesh);
    const frame = box(4.5, 3.45, 0.12, "#2e2a24", 0, 2.15, -1.38, 0.5);
    const matBoard = box(4.3, 3.26, 0.03, "#e9e2d2", 0, 2.15, -1.325, 0.9);
    const artMat = S.track(new THREE.MeshBasicMaterial({ map: texOn })); // 印刷物そのものの白黒を見せる
    const art = mesh(new THREE.PlaneGeometry(4.14, 3.1), artMat, 0, 2.15, -1.31);
    art.castShadow = false;
    // 絵画灯と作品プレート
    const lampBar = mesh(new THREE.CylinderGeometry(0.035, 0.035, 2.6, 14), S.mat.metal("#c9a24a"), 0, 4.02, -1.12);
    lampBar.rotation.z = Math.PI / 2;
    const plateMesh = box(0.62, 0.2, 0.03, "#d9d2c2", 2.62, 1.55, -1.44, 0.6);
    S.scene.add(frame, matBoard, art, lampBar, plateMesh, box(3.4, 0.1, 0.7, "#4c4238", 0, 0.32, -0.7));
    for (const bx of [-1.45, 1.45]) S.scene.add(box(0.12, 0.32, 0.6, "#3a332a", bx, 0.16, -0.7));
    const fig = S.props.figure("graphite"); fig.position.set(2.35, 0, 0.9); fig.rotation.y = 0.35;
    S.scene.add(fig);
    S.camera.fov = 34; S.camera.position.set(0.5, 2.2, 6.9); S.target.set(0, 1.95, -0.8);
    return {
      update(t, on) {
        artMat.map = on ? texOn : texOff;
        fig.position.x = 2.35 + Math.sin(ph(t) * TAU) * 0.35; // 鑑賞者が少し動く
        fig.rotation.y = 0.35 + Math.sin(ph(t) * TAU) * 0.12;
      },
      hud(_t, on) {
        const ratio = (on ? blackD : blackT) / (W * Hh);
        return { tag: on ? "誤差拡散:点の密度で階調" : "単純な二値化:階調が潰れる",
          lines: [`2階調 ${W}×${Hh} · 黒の割合 ${fmt.pct(ratio)}`, on ? "誤差を右と下へ 7/16・5/16…" : "しきい値 0.5 のみ"] };
      },
      select: [art],
      lab: { ca: 0 }, // 細かい点に色収差のにじみを付けない
    };
  },
};
export default demo;
