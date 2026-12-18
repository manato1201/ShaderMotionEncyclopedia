/* ライトマップ焼き込み。夕方の室内で、窓からの光の溜まりと隅の暗がりが
   壁・床に焼き付いている。off は焼き込みなしの平坦な明るさ。 */
import * as THREE from "three";

import { TAU } from "../../kit/math";
import type { Demo } from "../../demos/types";
const LOOP = 8;

const M=(c:string,r=0.85,mt=0)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:mt});
const G=(c:string,i=2.2)=>new THREE.MeshStandardMaterial({color:"#101114",emissive:c,emissiveIntensity:i,roughness:0.6});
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

function bakedTex(kind: "wall" | "floor" | "side") {
  return canvasTex(512, 512, (g, w, h) => {
    const base = g.createLinearGradient(0, 0, 0, h);
    if (kind === "floor") { base.addColorStop(0, "#7a5c40"); base.addColorStop(1, "#5d4630"); }
    else { base.addColorStop(0, "#cbb99e"); base.addColorStop(1, "#9a8468"); }
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    if (kind === "floor") { // 板目
      g.strokeStyle = "rgba(40,26,16,0.35)"; g.lineWidth = 2;
      for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(0, (i * h) / 8); g.lineTo(w, (i * h) / 8); g.stroke(); }
    }
    // 窓光の溜まり(斜めの明るい四角+ぼかし)
    g.save();
    g.translate(w * (kind === "side" ? 0.62 : 0.4), h * (kind === "floor" ? 0.55 : 0.42));
    g.rotate(kind === "floor" ? -0.35 : 0.12);
    const pool = g.createRadialGradient(0, 0, 10, 0, 0, w * 0.42);
    pool.addColorStop(0, "rgba(255,214,150,0.95)");
    pool.addColorStop(0.55, "rgba(255,190,110,0.45)");
    pool.addColorStop(1, "rgba(255,180,100,0)");
    g.fillStyle = pool;
    g.beginPath(); g.ellipse(0, 0, w * 0.44, h * 0.3, 0, 0, TAU); g.fill();
    g.restore();
    // 隅と下端のAO
    const ao = g.createLinearGradient(0, h * 0.55, 0, h);
    ao.addColorStop(0, "rgba(20,14,10,0)"); ao.addColorStop(1, "rgba(20,14,10,0.55)");
    g.fillStyle = ao; g.fillRect(0, 0, w, h);
    for (const x of [0, w]) {
      const side = g.createLinearGradient(x, 0, x + (x === 0 ? w * 0.22 : -w * 0.22), 0);
      side.addColorStop(0, "rgba(20,14,10,0.5)"); side.addColorStop(1, "rgba(20,14,10,0)");
      g.fillStyle = side; g.fillRect(0, 0, w, h);
    }
  });
}
const demo: Demo = {
  id: "baked-lightmap-uv", still: 2,
  setup(S) {
    S.studio({ floor: "none", focus: new THREE.Vector3(0, 1.2, 0), keyIntensity: 1.1, env: 0.1 });
    const wallMat = new THREE.MeshStandardMaterial({ map: bakedTex("wall"), roughness: 0.95 });
    const sideMat = new THREE.MeshStandardMaterial({ map: bakedTex("side"), roughness: 0.95 });
    const floorMat = new THREE.MeshStandardMaterial({ map: bakedTex("floor"), roughness: 0.9 });
    const flat = (c: string) => M(c, 0.95);
    const surfaces: { m: THREE.Mesh; baked: THREE.Material; plain: THREE.Material }[] = [];
    const surf = (geo: THREE.BufferGeometry, baked: THREE.Material, plainC: string, x: number, y: number, z: number, ry = 0, rx = 0) => {
      const m = mesh(geo, baked, x, y, z); m.rotation.set(rx, ry, 0); m.castShadow = false;
      surfaces.push({ m, baked, plain: flat(plainC) }); S.scene.add(m); return m;
    };
    surf(new THREE.PlaneGeometry(9, 4.6), wallMat, "#b3a189", 0, 2.3, -2.4);
    surf(new THREE.PlaneGeometry(6.4, 4.6), sideMat, "#a89478", -4.2, 2.3, 0.6, Math.PI / 2);
    surf(new THREE.PlaneGeometry(9, 6.4), floorMat, "#6d5238", 0, 0, 0.6, 0, -Math.PI / 2);
    // 窓(左壁)とカーテン
    const win = mesh(new THREE.PlaneGeometry(2.4, 2.8), G("#ffd9a0", 1.6), -4.14, 2.6, -0.6);
    win.rotation.y = Math.PI / 2; win.castShadow = false; S.scene.add(win);
    const curtain = box(0.08, 3.0, 0.55, "#8a4a3c", -4.05, 2.55, 0.85);
    S.scene.add(curtain);
    // ソファ・テーブル・本棚・ランプ
    const sofa = new THREE.Group();
    sofa.add(box(2.5, 0.55, 1.0, "#5d6e5a", 0, 0.45, 0), box(2.5, 0.85, 0.28, "#54654f", 0, 0.95, -0.4),
      box(0.3, 0.75, 1.0, "#54654f", -1.35, 0.62, 0), box(0.3, 0.75, 1.0, "#54654f", 1.35, 0.62, 0),
      box(0.62, 0.5, 0.16, "#c98a4b", -0.7, 0.85, -0.22), box(0.62, 0.5, 0.16, "#a85f4a", 0.65, 0.85, -0.22));
    sofa.position.set(0.7, 0, -1.35); S.scene.add(sofa);
    S.scene.add(box(1.7, 0.09, 0.8, "#4c3d2f", 0.7, 0.42, 0.15), box(0.1, 0.4, 0.1, "#3a2f24", 0.0, 0.2, 0.15), box(0.1, 0.4, 0.1, "#3a2f24", 1.4, 0.2, 0.15));
    const shelf = new THREE.Group();
    shelf.add(box(1.5, 2.6, 0.34, "#4c3d2f", 0, 1.3, 0));
    const bookCols = ["#a85f4a", "#5d7a8a", "#c9a44b", "#6e8a5d", "#8a5d7a"];
    for (let sIdx = 0; sIdx < 4; sIdx++) for (let i = 0; i < 7; i++)
      shelf.add(box(0.13, 0.42 + ((i * 7 + sIdx * 3) % 3) * 0.05, 0.2, bookCols[(i + sIdx) % 5]!, -0.55 + i * 0.17, 0.55 + sIdx * 0.58, 0.1));
    shelf.position.set(3.1, 0, -2.05); S.scene.add(shelf);
    const lampBall = sph(0.17, "#ffd9a0", -2.9, 1.75, -1.7, 0.4);
    (lampBall.material as THREE.MeshStandardMaterial).emissive = new THREE.Color("#ffb056");
    (lampBall.material as THREE.MeshStandardMaterial).emissiveIntensity = 1.6;
    S.scene.add(lampBall, cyl(0.025, 0.025, 1.6, "#33302c", -2.9, 0.85, -1.7));
    // 漂う塵(光の中で見える)
    const dustN = 90, dustPos = new Float32Array(dustN * 3), dustSeed: number[] = [];
    for (let i = 0; i < dustN; i++) dustSeed.push(Math.random() * 0 + ((i * 37) % 101) / 101);
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPos, 3));
    const dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({ color: "#ffe2b0", size: 0.035, transparent: true, opacity: 0.8, depthWrite: false }));
    S.scene.add(dust);
    S.camera.fov = 38; S.camera.position.set(1.6, 2.2, 6.8); S.target.set(0, 1.25, -0.6);
    return {
      update(t, on) {
        for (const s of surfaces) s.m.material = on ? s.baked : s.plain;
        curtain.rotation.x = Math.sin(ph(t) * TAU * 2) * 0.045;
        const p = ph(t);
        for (let i = 0; i < dustN; i++) {
          const sd = dustSeed[i]!;
          dustPos[i * 3] = -3.6 + ((sd * 7) % 1) * 6.4 + Math.sin(p * TAU + sd * 20) * 0.22;
          dustPos[i * 3 + 1] = 0.5 + ((sd * 13) % 1) * 2.8 + Math.sin(p * TAU * 2 + sd * 31) * 0.14;
          dustPos[i * 3 + 2] = -1.9 + ((sd * 29) % 1) * 3.4;
        }
        dustGeo.attributes.position!.needsUpdate = true;
        (dust.material as THREE.PointsMaterial).opacity = on ? 0.85 : 0.25;
      },
      hud(_t, on) {
        return { tag: on ? "光の溜まりと隅の暗がりを焼き込み" : "焼き込みなし(平坦)",
          lines: [`ライトマップ 512×512 · 面 ${surfaces.length} 枚`, on ? "実行時の追加ライト 0 灯" : "跳ね返り光なし"] };
      },
      select: [sofa],
    };
  },
};
export default demo;
