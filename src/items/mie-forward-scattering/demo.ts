/* 雲の白さと太陽の暈(ミー散乱)。水滴は光を前方へ強く散らすので、
   雲は白く、太陽の周りに明るい暈ができる。off は青灰色の雲。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU, lerp, rng } from "../../kit/math";
import type { Demo } from "../../demos/types";
const LOOP = 5;

const M=(c:string,r=0.85,mt=0)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:mt});
function mesh(geo:THREE.BufferGeometry,mat:THREE.Material,x=0,y=0,z=0){const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;return m;}
const sph=(rad:number,c:string,x=0,y=0,z=0,r=0.6)=>mesh(new THREE.SphereGeometry(rad,36,24),M(c,r),x,y,z);
const ph=(t:number)=>((t/LOOP)%1+1)%1;

function canvasTex(w:number,h:number,draw:(g:CanvasRenderingContext2D,w:number,h:number)=>void){
  const c=document.createElement("canvas");c.width=w;c.height=h;
  const g=c.getContext("2d");if(!g)throw new Error("2d canvas");
  draw(g,w,h);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t;
}

const demo: Demo = {
  id: "mie-forward-scattering", still: 1.5,
  setup(S) {
    S.studio({ floor: "none", focus: new THREE.Vector3(0, 1.8, -2), keyIntensity: 2.2, env: 0.25, fogNear: 18, fogFar: 44 });
    S.scene.background = new THREE.Color("#6fa8d8");
    S.scene.fog = new THREE.Fog("#9cc2e2", 18, 44);
    // 太陽と暈
    const sunPos = new THREE.Vector3(4.3, 4.05, -7.5);
    const sun = sph(0.42, "#fff6e0", sunPos.x, sunPos.y, sunPos.z, 0.2);
    (sun.material as THREE.MeshStandardMaterial).emissive = new THREE.Color("#fff0c8");
    (sun.material as THREE.MeshStandardMaterial).emissiveIntensity = 5;
    sun.castShadow = false; S.scene.add(sun);
    const haloTex = canvasTex(256, 256, (g, w, h) => {
      const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
      gr.addColorStop(0, "rgba(255,250,235,0.95)"); gr.addColorStop(0.3, "rgba(255,242,210,0.45)"); gr.addColorStop(1, "rgba(255,240,205,0)");
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
    });
    const halo = mesh(new THREE.PlaneGeometry(5.6, 5.6),
      new THREE.MeshBasicMaterial({ map: haloTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }),
      sunPos.x, sunPos.y, sunPos.z + 0.3);
    halo.castShadow = halo.receiveShadow = false; S.scene.add(halo);
    // 雲の塊(球の集まり)。材質を共有して白さと灰色を切り替える
    const cloudMat = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 1, emissive: "#ffffff", emissiveIntensity: 0.35 });
    const rand = rng(23);
    const clouds: THREE.Group[] = [];
    const cloudDefs: [number, number, number, number][] = [
      [-2.6, 2.5, -5.6, 1.25], [0.4, 3.3, -6.4, 1.0], [3.1, 2.1, -5.2, 1.1], [-0.9, 1.55, -4.4, 0.85], [0.9, 3.95, -6.8, 0.8],
    ];
    for (const [cx, cy, cz, s] of cloudDefs) {
      const cl = new THREE.Group();
      const n = 9;
      for (let i = 0; i < n; i++) {
        const px = (rand() - 0.5) * 2.2, py = (rand() - 0.5) * 0.75, pz = (rand() - 0.5) * 0.7;
        const puff = mesh(new THREE.SphereGeometry(0.42 + rand() * 0.4, 28, 20), cloudMat, px, py, pz);
        puff.scale.y = 0.72; puff.castShadow = false; cl.add(puff);
      }
      cl.position.set(cx, cy, cz); cl.scale.setScalar(s);
      cl.userData.x = cx;
      clouds.push(cl); S.scene.add(cl);
    }
    // 下の丘と家
    const hill = sph(7.5, "#5d8a52", -3.5, -6.4, -7, 1); hill.castShadow = false; S.scene.add(hill);
    const hill2 = sph(8.5, "#6d9a5c", 5.5, -7.2, -8, 1); hill2.castShadow = false; S.scene.add(hill2);
    S.camera.fov = 38; S.camera.position.set(0, 2.1, 5.8); S.target.set(0.3, 2.4, -4);
    let haloI = 1, white = 1;
    const whiteCol = new THREE.Color("#ffffff"), greyCol = new THREE.Color("#7d90a8");
    return {
      update(t, on) {
        const p = ph(t);
        haloI = on ? 0.92 + Math.sin(p * TAU * 2) * 0.08 : 0.12;
        (halo.material as THREE.MeshBasicMaterial).opacity = haloI;
        white = on ? 1 : 0.35;
        cloudMat.color.lerpColors(greyCol, whiteCol, white);
        cloudMat.emissiveIntensity = lerp(0.02, 0.38, white);
        clouds.forEach((cl, i) => {
          cl.position.x = (cl.userData.x as number) + Math.sin(p * TAU + i * 1.7) * 0.4;
        });
      },
      hud(_t, on) {
        return { tag: on ? "白い雲と太陽の暈" : "青灰色の雲・暈なし",
          lines: [`暈の強さ ${fmt.pct(haloI)} · 雲の白さ ${fmt.pct(white)}`, "水滴が光を前方へ散らす"] };
      },
      select: [sun],
    };
  },
};
export default demo;
