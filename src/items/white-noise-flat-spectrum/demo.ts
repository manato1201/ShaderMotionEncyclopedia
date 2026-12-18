/* ホワイトノイズ。ブラウン管テレビの砂嵐画面がちらつく。
   off は滑らかな放送画面。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU, rng } from "../../kit/math";
import type { Demo } from "../../demos/types";
const LOOP = 6;

const M=(c:string,r=0.85,mt=0)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:mt});
function mesh(geo:THREE.BufferGeometry,mat:THREE.Material,x=0,y=0,z=0){const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;return m;}
const box=(w:number,h:number,d:number,c:string,x=0,y=0,z=0,r=0.85)=>mesh(new THREE.BoxGeometry(w,h,d),M(c,r),x,y,z);
const sph=(rad:number,c:string,x=0,y=0,z=0,r=0.6)=>mesh(new THREE.SphereGeometry(rad,36,24),M(c,r),x,y,z);
const cyl=(r1:number,r2:number,h:number,c:string,x=0,y=0,z=0,seg=24)=>mesh(new THREE.CylinderGeometry(r1,r2,h,seg),M(c,0.8),x,y,z);
const ph=(t:number)=>((t/LOOP)%1+1)%1;

function canvasTex(w:number,h:number,draw:(g:CanvasRenderingContext2D,w:number,h:number)=>void){
  const c=document.createElement("canvas");c.width=w;c.height=h;
  const g=c.getContext("2d");if(!g)throw new Error("2d canvas");
  draw(g,w,h);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t;
}

const demo: Demo = {
  id: "white-noise-flat-spectrum", still: 1.5,
  setup(S) {
    S.studio({ floor: "plain", focus: new THREE.Vector3(0, 1.5, 0), keyIntensity: 1.2, env: 0.12 });
    S.scene.add(box(10, 5.0, 0.16, "#5d564c", 0, 2.5, -2.2));
    // ノイズのフレームを12枚事前生成(画素ごとに独立)
    const NW = 220, NH = 165, FRAMES = 12;
    const noiseTexs: THREE.CanvasTexture[] = [];
    let sigmaSum = 0;
    for (let f = 0; f < FRAMES; f++) {
      const rand = rng(100 + f);
      let sum = 0, sum2 = 0;
      const tex = canvasTex(NW, NH, (g) => {
        const img = g.createImageData(NW, NH);
        for (let i = 0; i < NW * NH; i++) {
          const v = rand();
          sum += v; sum2 += v * v;
          const px = Math.floor(v * 255);
          img.data[i * 4] = px; img.data[i * 4 + 1] = px; img.data[i * 4 + 2] = px; img.data[i * 4 + 3] = 255;
        }
        g.putImageData(img, 0, 0);
      });
      const mean = sum / (NW * NH);
      sigmaSum += Math.sqrt(sum2 / (NW * NH) - mean * mean);
      tex.magFilter = THREE.NearestFilter;
      noiseTexs.push(tex);
    }
    const sigma = sigmaSum / FRAMES;
    // 放送画面(滑らかな風景)
    const broadcast = canvasTex(440, 330, (g, w, h) => {
      const sky = g.createLinearGradient(0, 0, 0, h * 0.62);
      sky.addColorStop(0, "#5ea9e8"); sky.addColorStop(1, "#cfe8f8");
      g.fillStyle = sky; g.fillRect(0, 0, w, h * 0.62);
      g.fillStyle = "#ffd76e"; g.beginPath(); g.arc(w * 0.78, h * 0.2, 30, 0, TAU); g.fill();
      g.fillStyle = "#5d8a52";
      g.beginPath(); g.moveTo(0, h * 0.62);
      g.quadraticCurveTo(w * 0.3, h * 0.38, w * 0.58, h * 0.62);
      g.quadraticCurveTo(w * 0.82, h * 0.45, w, h * 0.62);
      g.lineTo(w, h); g.lineTo(0, h); g.fill();
      g.fillStyle = "#ffffff";
      for (const [x, y] of [[0.2, 0.16], [0.52, 0.1]] as const) {
        g.beginPath(); g.ellipse(w * x, h * y, 46, 15, 0, 0, TAU); g.fill();
      }
    });
    // テレビ本体
    const tv = new THREE.Group();
    tv.add(box(2.5, 1.95, 0.85, "#3a332c", 0, 0, 0, 0.7));
    const screenMat = new THREE.MeshBasicMaterial({ map: noiseTexs[0] });
    const screen = mesh(new THREE.PlaneGeometry(2.05, 1.55), screenMat, -0.12, 0.02, 0.44);
    screen.castShadow = false; tv.add(screen);
    tv.add(cyl(0.09, 0.09, 0.06, "#22262c", 1.08, 0.55, 0.44, 20), cyl(0.09, 0.09, 0.06, "#22262c", 1.08, 0.22, 0.44, 20));
    const antL = cyl(0.012, 0.012, 1.5, "#b9bec6", -0.55, 1.55, 0, 8); antL.rotation.z = 0.55;
    const antR = cyl(0.012, 0.012, 1.5, "#b9bec6", 0.55, 1.55, 0, 8); antR.rotation.z = -0.55;
    tv.add(antL, antR);
    tv.position.set(-0.55, 1.55, -0.9); tv.rotation.y = 0.12;
    S.scene.add(tv);
    S.scene.add(box(3.1, 0.1, 1.1, "#4c3d2f", -0.55, 0.5, -0.9),
      box(0.1, 0.5, 0.1, "#3a2f24", -1.9, 0.25, -0.9), box(0.1, 0.5, 0.1, "#3a2f24", 0.8, 0.25, -0.9));
    // ソファの背と猫
    const sofa = new THREE.Group();
    sofa.add(box(2.7, 0.85, 0.95, "#5d4a5e", 0, 0.62, 0), box(2.7, 0.75, 0.26, "#534257", 0, 1.15, 0.38));
    sofa.position.set(1.55, 0, 1.95); sofa.rotation.y = Math.PI + 0.25;
    S.scene.add(sofa);
    const cat = new THREE.Group();
    const catBody = sph(0.21, "#2e2a28", 0, 0.14, 0, 0.9); catBody.scale.set(1.35, 0.75, 0.9);
    cat.add(catBody, sph(0.13, "#2e2a28", 0.3, 0.22, 0, 0.9));
    for (const z of [-0.07, 0.07]) {
      const ear = mesh(new THREE.ConeGeometry(0.05, 0.11, 4), M("#2e2a28", 0.9), 0.3, 0.37, z);
      cat.add(ear);
    }
    cat.position.set(2.6, 1.02, 1.7); cat.rotation.y = -0.6;
    S.scene.add(cat);
    S.camera.fov = 36; S.camera.position.set(0.7, 2.1, 6.4); S.target.set(-0.2, 1.5, -0.6);
    let frame = 0;
    return {
      update(t, on) {
        const p = ph(t);
        frame = Math.floor(p * FRAMES * 4) % FRAMES; // 8fpsで切り替わる砂嵐
        screenMat.map = on ? noiseTexs[frame]! : broadcast;
        tv.position.y = 1.55 + (on ? Math.sin(p * TAU * 24) * 0.004 : 0);
        cat.rotation.y = -0.6 + Math.sin(p * TAU * 2) * 0.06;
      },
      hud(_t, on) {
        return { tag: on ? "砂嵐のホワイトノイズ" : "滑らかな放送画面",
          lines: [on ? `画素の標準偏差 ${fmt.num(sigma)} · フレーム ${frame + 1}/${FRAMES}` : "ノイズなし",
                  "隣の画素と無相関なざらつき"] };
      },
      select: [tv],
      lab: { ca: 0 },
    };
  },
};
export default demo;
