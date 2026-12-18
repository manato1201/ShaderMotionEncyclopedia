/* 光条(スターバースト)。夜の街灯から細い光の棘が放射する。
   off は丸いハロだけ。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU } from "../../kit/math";
import type { Demo } from "../../demos/types";
const LOOP = 8;

type V3=[number,number,number];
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
  id: "diffraction-starburst-spikes", still: 2,
  setup(S) {
    S.studio({ floor: "plain", focus: new THREE.Vector3(0, 1.6, 0), keyIntensity: 0.8, env: 0.08 });
    S.scene.background = new THREE.Color("#0a0f1c");
    for (let i = 0; i < 7; i++)
      S.scene.add(box(1.5, 2.6 + (i % 3) * 0.9, 0.8, "#121a2a", -4.8 + i * 1.6, 1.5, -4.6));
    // 街灯
    const lamp = new THREE.Group();
    lamp.add(cyl(0.05, 0.07, 3.1, "#22262e", 0, 1.55, 0), box(0.7, 0.08, 0.08, "#22262e", 0.3, 3.12, 0));
    const bulb = sph(0.16, "#fff2d8", 0.62, 3.02, 0, 0.25);
    (bulb.material as THREE.MeshStandardMaterial).emissive = new THREE.Color("#ffd9a0");
    (bulb.material as THREE.MeshStandardMaterial).emissiveIntensity = 4;
    lamp.add(bulb); lamp.position.set(-1.15, 0, 0.4); S.scene.add(lamp);
    const cx = -0.53, cy = 3.02, cz = 0.45;
    // ハロ(放射グラデーション)
    const haloTex = canvasTex(256, 256, (g, w, h) => {
      const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
      gr.addColorStop(0, "rgba(255,230,190,0.9)"); gr.addColorStop(0.35, "rgba(255,205,140,0.32)"); gr.addColorStop(1, "rgba(255,190,110,0)");
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
    });
    const halo = mesh(new THREE.PlaneGeometry(2.6, 2.6),
      new THREE.MeshBasicMaterial({ map: haloTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }), cx, cy, cz);
    halo.castShadow = halo.receiveShadow = false; S.scene.add(halo);
    // 光条: 先細りの三角形を8本
    const spikes = new THREE.Group(); spikes.position.set(cx, cy, cz + 0.01);
    const spikeMat = new THREE.MeshBasicMaterial({ color: "#ffe2b0", transparent: true, opacity: 0.75, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
    const spikeGeo = new THREE.BufferGeometry();
    spikeGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array([-0.035, 0, 0, 0.035, 0, 0, 0, 1, 0]), 3));
    spikeGeo.computeVertexNormals();
    const spikeMeshes: THREE.Mesh[] = [];
    for (let i = 0; i < 8; i++) {
      const s = mesh(spikeGeo, spikeMat); s.castShadow = s.receiveShadow = false;
      s.rotation.z = (i / 8) * TAU + 0.2;
      spikes.add(s); spikeMeshes.push(s);
    }
    S.scene.add(spikes);
    // 遠くの小さい街灯と車のライト
    for (const [x, y, z] of [[2.6, 2.2, -2.6], [4.1, 1.9, -3.4], [-3.6, 2.4, -3.0]] as V3[]) {
      const b = sph(0.07, "#ffe6bb", x, y, z, 0.3);
      (b.material as THREE.MeshStandardMaterial).emissive = new THREE.Color("#ffc978");
      (b.material as THREE.MeshStandardMaterial).emissiveIntensity = 2.4;
      S.scene.add(b, cyl(0.03, 0.04, y, "#1d2129", x, y / 2, z));
    }
    S.camera.fov = 36; S.camera.position.set(0.5, 2.2, 7.9); S.target.set(-0.2, 1.95, 0);
    let len = 0;
    return {
      update(t, on) {
        const p = ph(t);
        len = on ? 1.55 + Math.sin(p * TAU * 2) * 0.35 : 0;
        spikes.visible = on;
        spikes.rotation.z = p * (TAU / 4); // 長短交互の対称で頭尾一致
        spikeMeshes.forEach((s, i) => { s.scale.y = len * (i % 2 ? 0.62 : 1); });
        const hs = on ? 0.85 : 1.25;
        halo.scale.setScalar(hs + Math.sin(p * TAU * 2) * 0.05);
      },
      hud(_t, on) {
        return { tag: on ? "光条が放射する(8 本)" : "丸いハロだけ",
          lines: [on ? `光条の長さ ${fmt.num(len)} m · 長短交互` : "回折の棘なし", "絞り羽根 8 枚 → 光条 8 本"] };
      },
      select: [lamp],
    };
  },
};
export default demo;
